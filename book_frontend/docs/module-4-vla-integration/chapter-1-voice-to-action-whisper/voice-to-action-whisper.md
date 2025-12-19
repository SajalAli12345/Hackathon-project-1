---
sidebar_position: 2
title: 'Voice-to-Action with OpenAI Whisper'
---

# Voice-to-Action with OpenAI Whisper

## OpenAI Whisper API Setup and Configuration

OpenAI Whisper is a state-of-the-art speech recognition model that can transcribe speech with high accuracy. For robotics applications, Whisper provides a powerful way to convert natural voice commands into structured text that can be processed by cognitive planning systems.

### System Requirements

- **Internet Connection**: Required for API access (alternatively, local model deployment possible)
- **Audio Input**: Microphone or audio stream capability
- **Python Environment**: 3.8+ with OpenAI Python library
- **API Key**: Valid OpenAI API key for Whisper access

### Installation and Setup

```bash
# Install OpenAI Python library
pip install openai

# For audio processing
pip install pyaudio numpy sounddevice
```

### Basic Whisper API Usage

```python
import openai
import asyncio
from pathlib import Path

# Set your OpenAI API key
openai.api_key = "YOUR_API_KEY_HERE"

async def transcribe_audio(audio_file_path):
    """
    Transcribe audio file using OpenAI Whisper API
    """
    try:
        with open(audio_file_path, "rb") as audio_file:
            transcript = await openai.Audio.atranscribe(
                "whisper-1",
                audio_file,
                response_format="verbose_json",
                timestamp_granularities=["word", "segment"]
            )

        return transcript.text
    except Exception as e:
        print(f"Error transcribing audio: {e}")
        return None

# Example usage
audio_path = "voice_command.wav"
result = transcribe_audio(audio_path)
print(f"Transcribed text: {result}")
```

## Audio Input Processing

### Real-time Audio Capture

For real-time voice command processing, we need to capture audio from the microphone:

```python
import pyaudio
import wave
import numpy as np
import asyncio
import threading
from datetime import datetime

class VoiceCommandProcessor:
    def __init__(self, chunk_size=1024, sample_rate=16000, channels=1):
        self.chunk_size = chunk_size
        self.sample_rate = sample_rate
        self.channels = channels
        self.format = pyaudio.paInt16
        self.audio = pyaudio.PyAudio()

        # Threshold for voice activity detection
        self.energy_threshold = 1000

    def record_audio(self, duration=5, filename=None):
        """
        Record audio for specified duration
        """
        if filename is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"voice_command_{timestamp}.wav"

        stream = self.audio.open(
            format=self.format,
            channels=self.channels,
            rate=self.sample_rate,
            input=True,
            frames_per_buffer=self.chunk_size
        )

        print(f"Recording for {duration} seconds...")
        frames = []

        for _ in range(0, int(self.sample_rate / self.chunk_size * duration)):
            data = stream.read(self.chunk_size)
            frames.append(data)

        print("Recording finished.")

        stream.stop_stream()
        stream.close()

        # Save the recorded audio
        wf = wave.open(filename, 'wb')
        wf.setnchannels(self.channels)
        wf.setsampwidth(self.audio.get_sample_size(self.format))
        wf.setframerate(self.sample_rate)
        wf.writeframes(b''.join(frames))
        wf.close()

        return filename

    def detect_voice_activity(self, audio_data):
        """
        Simple energy-based voice activity detection
        """
        audio_array = np.frombuffer(audio_data, dtype=np.int16)
        energy = np.sum(audio_array ** 2) / len(audio_array)
        return energy > self.energy_threshold

# Example usage
processor = VoiceCommandProcessor()
audio_file = processor.record_audio(duration=5)
print(f"Recorded audio saved to: {audio_file}")
```

### Voice Activity Detection

To optimize Whisper API usage and reduce costs, implement voice activity detection:

```python
import numpy as np
from scipy.signal import butter, filtfilt

class VoiceActivityDetector:
    def __init__(self, sample_rate=16000, frame_duration=0.025, threshold_multiplier=1.5):
        self.sample_rate = sample_rate
        self.frame_size = int(sample_rate * frame_duration)
        self.threshold_multiplier = threshold_multiplier
        self.background_energy = 0
        self.energy_history = []
        self.history_size = 100  # Number of frames to maintain background noise estimate

    def calculate_energy(self, audio_frame):
        """Calculate energy of audio frame"""
        audio_array = np.frombuffer(audio_frame, dtype=np.int16).astype(np.float32)
        energy = np.sum(audio_array ** 2) / len(audio_array)
        return energy

    def update_background_noise(self, energy):
        """Update background noise estimate"""
        self.energy_history.append(energy)
        if len(self.energy_history) > self.history_size:
            self.energy_history.pop(0)

        if self.energy_history:
            self.background_energy = np.mean(self.energy_history)

    def is_voice_active(self, audio_frame):
        """Detect if voice is active in the current frame"""
        energy = self.calculate_energy(audio_frame)
        self.update_background_noise(energy)

        threshold = self.background_energy * self.threshold_multiplier
        return energy > threshold, energy

# Integration with audio recording
def record_until_silence(processor, vad, silence_duration=1.0, max_duration=10.0):
    """
    Record audio until silence is detected for specified duration
    """
    stream = processor.audio.open(
        format=processor.format,
        channels=processor.channels,
        rate=processor.sample_rate,
        input=True,
        frames_per_buffer=processor.chunk_size
    )

    frames = []
    silence_frames = 0
    max_silence_frames = int(silence_duration * processor.sample_rate / processor.chunk_size)
    max_frames = int(max_duration * processor.sample_rate / processor.chunk_size)

    print("Listening for voice command...")

    while len(frames) < max_frames:
        data = stream.read(processor.chunk_size)
        frames.append(data)

        is_voice, energy = vad.is_voice_active(data)

        if is_voice:
            silence_frames = 0  # Reset silence counter when voice detected
        else:
            silence_frames += 1

        # Stop recording if sufficient silence detected
        if silence_frames >= max_silence_frames and len(frames) > 10:  # Minimum recording length
            break

    stream.stop_stream()
    stream.close()

    # Save the recorded audio
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"command_{timestamp}.wav"

    wf = wave.open(filename, 'wb')
    wf.setnchannels(processor.channels)
    wf.setsampwidth(processor.audio.get_sample_size(processor.format))
    wf.setframerate(processor.sample_rate)
    wf.writeframes(b''.join(frames))
    wf.close()

    return filename
```

## Natural Language Processing for Robot Commands

Once we have transcribed text from Whisper, we need to process it into structured robot commands:

```python
import re
from enum import Enum
from dataclasses import dataclass
from typing import List, Dict, Optional

class RobotAction(Enum):
    MOVE_FORWARD = "move_forward"
    MOVE_BACKWARD = "move_backward"
    TURN_LEFT = "turn_left"
    TURN_RIGHT = "turn_right"
    ROTATE_LEFT = "rotate_left"
    ROTATE_RIGHT = "rotate_right"
    STOP = "stop"
    PICK_UP = "pick_up"
    PLACE_DOWN = "place_down"
    WAVE = "wave"
    NOD = "nod"
    GREET = "greet"
    FOLLOW_ME = "follow_me"
    GO_TO_LOCATION = "go_to_location"

@dataclass
class CommandIntent:
    action: RobotAction
    parameters: Dict[str, str]
    confidence: float

class CommandParser:
    def __init__(self):
        self.action_patterns = {
            RobotAction.MOVE_FORWARD: [
                r"go\s+(?:forward|ahead|straight)",
                r"move\s+(?:forward|ahead|straight)",
                r"walk\s+(?:forward|ahead|straight)",
                r"come\s+here",
                r"approach"
            ],
            RobotAction.MOVE_BACKWARD: [
                r"go\s+backward",
                r"move\s+backward",
                r"walk\s+backward",
                r"go\s+back",
                r"step\s+back"
            ],
            RobotAction.TURN_LEFT: [
                r"turn\s+left",
                r"rotate\s+left",
                r"pivot\s+left",
                r"go\s+left"
            ],
            RobotAction.TURN_RIGHT: [
                r"turn\s+right",
                r"rotate\s+right",
                r"pivot\s+right",
                r"go\s+right"
            ],
            RobotAction.STOP: [
                r"stop",
                r"halt",
                r"freeze",
                r"pause",
                r"stand\s+still"
            ],
            RobotAction.PICK_UP: [
                r"pick\s+up\s+(?P<object>\w+)",
                r"grab\s+(?P<object>\w+)",
                r"take\s+(?P<object>\w+)",
                r"lift\s+(?P<object>\w+)"
            ],
            RobotAction.PLACE_DOWN: [
                r"place\s+(?P<object>\w+)\s+down",
                r"put\s+(?P<object>\w+)\s+down",
                r"drop\s+(?P<object>\w+)",
                r"set\s+(?P<object>\w+)\s+down"
            ],
            RobotAction.WAVE: [
                r"wave",
                r"wag\s+hand",
                r"hello",
                r"greet"
            ],
            RobotAction.NOD: [
                r"nod",
                r"yes",
                r"agree",
                r"confirm"
            ],
            RobotAction.GREET: [
                r"say\s+hello",
                r"greet\s+(?P<target>\w+)",
                r"introduce\s+yourself"
            ],
            RobotAction.FOLLOW_ME: [
                r"follow\s+me",
                r"come\s+with\s+me",
                r"stay\s+close"
            ],
            RobotAction.GO_TO_LOCATION: [
                r"go\s+to\s+(?P<location>\w+)",
                r"move\s+to\s+(?P<location>\w+)",
                r"navigate\s+to\s+(?P<location>\w+)",
                r"find\s+(?P<location>\w+)"
            ]
        }

    def parse_command(self, text: str) -> Optional[CommandIntent]:
        """
        Parse natural language command and extract intent
        """
        text = text.lower().strip()

        for action, patterns in self.action_patterns.items():
            for pattern in patterns:
                match = re.search(pattern, text)
                if match:
                    # Extract parameters if available
                    parameters = match.groupdict()

                    # Calculate confidence based on match strength
                    confidence = self._calculate_confidence(text, pattern, match)

                    return CommandIntent(
                        action=action,
                        parameters=parameters,
                        confidence=confidence
                    )

        return None

    def _calculate_confidence(self, text: str, pattern: str, match) -> float:
        """
        Calculate confidence score for the match
        """
        # Base confidence on how much of the text was matched
        match_length = len(match.group(0))
        text_length = len(text)

        # Higher confidence if more of the text matches the command pattern
        base_confidence = min(match_length / text_length, 1.0)

        # Boost confidence for exact pattern matches
        if re.fullmatch(pattern.replace("(?P<\\w+>", "").replace(")", ""), text.strip()):
            base_confidence *= 1.2

        return min(base_confidence, 1.0)

# Example usage
parser = CommandParser()
command_text = "Please pick up the red ball and bring it to me"
intent = parser.parse_command(command_text)

if intent:
    print(f"Detected action: {intent.action.value}")
    print(f"Parameters: {intent.parameters}")
    print(f"Confidence: {intent.confidence:.2f}")
else:
    print("No command detected")
```

## Robot Command Execution Interface

Now let's create an interface to convert parsed intents into ROS 2 commands:

```python
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_msgs.msg import String
from sensor_msgs.msg import JointState
import json

class VoiceCommandExecutor(Node):
    def __init__(self):
        super().__init__('voice_command_executor')

        # Publishers for different robot capabilities
        self.cmd_vel_publisher = self.create_publisher(Twist, '/cmd_vel', 10)
        self.joint_publisher = self.create_publisher(JointState, '/joint_commands', 10)
        self.action_publisher = self.create_publisher(String, '/robot_actions', 10)

        # Timer for command execution
        self.command_timer = self.create_timer(0.1, self.execute_commands)

        # Queue for pending commands
        self.command_queue = []

        # Current robot state
        self.robot_state = {
            'position': {'x': 0.0, 'y': 0.0, 'theta': 0.0},
            'velocity': {'linear': 0.0, 'angular': 0.0},
            'joints': {},
            'gripper': 'open'  # or 'closed'
        }

    def execute_command_intent(self, intent: CommandIntent):
        """
        Execute a parsed command intent
        """
        if intent.action == RobotAction.MOVE_FORWARD:
            self.move_forward()
        elif intent.action == RobotAction.MOVE_BACKWARD:
            self.move_backward()
        elif intent.action == RobotAction.TURN_LEFT:
            self.turn_left()
        elif intent.action == RobotAction.TURN_RIGHT:
            self.turn_right()
        elif intent.action == RobotAction.STOP:
            self.stop_motion()
        elif intent.action == RobotAction.PICK_UP:
            self.pick_up_object(intent.parameters.get('object', 'object'))
        elif intent.action == RobotAction.PLACE_DOWN:
            self.place_down_object(intent.parameters.get('object', 'object'))
        elif intent.action == RobotAction.WAVE:
            self.wave_hand()
        elif intent.action == RobotAction.NOD:
            self.nod_head()
        elif intent.action == RobotAction.GREET:
            self.greet_person(intent.parameters.get('target', 'person'))
        elif intent.action == RobotAction.FOLLOW_ME:
            self.follow_person()
        elif intent.action == RobotAction.GO_TO_LOCATION:
            self.go_to_location(intent.parameters.get('location', 'destination'))

        self.get_logger().info(f"Executed command: {intent.action.value} with confidence {intent.confidence:.2f}")

    def move_forward(self, speed=0.5, duration=2.0):
        """Move robot forward"""
        twist = Twist()
        twist.linear.x = speed
        self.cmd_vel_publisher.publish(twist)

        # Schedule stop after duration
        timer = self.create_timer(duration, lambda: self.stop_motion())

    def move_backward(self, speed=0.5, duration=2.0):
        """Move robot backward"""
        twist = Twist()
        twist.linear.x = -speed
        self.cmd_vel_publisher.publish(twist)

        # Schedule stop after duration
        timer = self.create_timer(duration, lambda: self.stop_motion())

    def turn_left(self, angular_speed=0.5, duration=1.0):
        """Turn robot left"""
        twist = Twist()
        twist.angular.z = angular_speed
        self.cmd_vel_publisher.publish(twist)

        # Schedule stop after duration
        timer = self.create_timer(duration, lambda: self.stop_motion())

    def turn_right(self, angular_speed=0.5, duration=1.0):
        """Turn robot right"""
        twist = Twist()
        twist.angular.z = -angular_speed
        self.cmd_vel_publisher.publish(twist)

        # Schedule stop after duration
        timer = self.create_timer(duration, lambda: self.stop_motion())

    def stop_motion(self):
        """Stop all robot motion"""
        twist = Twist()
        self.cmd_vel_publisher.publish(twist)

    def pick_up_object(self, object_name):
        """Simulate picking up an object"""
        action_msg = String()
        action_msg.data = f"pick_up:{object_name}"
        self.action_publisher.publish(action_msg)

        # Update gripper state
        self.robot_state['gripper'] = 'closed'
        self.get_logger().info(f"Picked up {object_name}")

    def place_down_object(self, object_name):
        """Simulate placing down an object"""
        action_msg = String()
        action_msg.data = f"place_down:{object_name}"
        self.action_publisher.publish(action_msg)

        # Update gripper state
        self.robot_state['gripper'] = 'open'
        self.get_logger().info(f"Placed down {object_name}")

    def wave_hand(self):
        """Simulate waving gesture"""
        action_msg = String()
        action_msg.data = "wave_hand"
        self.action_publisher.publish(action_msg)

    def nod_head(self):
        """Simulate nodding gesture"""
        action_msg = String()
        action_msg.data = "nod_head"
        self.action_publisher.publish(action_msg)

    def greet_person(self, person_name):
        """Simulate greeting a person"""
        action_msg = String()
        action_msg.data = f"greet:{person_name}"
        self.action_publisher.publish(action_msg)

    def follow_person(self):
        """Simulate following behavior"""
        action_msg = String()
        action_msg.data = "follow_person"
        self.action_publisher.publish(action_msg)

    def go_to_location(self, location):
        """Simulate navigation to location"""
        action_msg = String()
        action_msg.data = f"navigate_to:{location}"
        self.action_publisher.publish(action_msg)

# Integration with voice processing
def process_voice_command(transcript: str, executor: VoiceCommandExecutor):
    """
    Process a voice command from transcript to robot action
    """
    parser = CommandParser()
    intent = parser.parse_command(transcript)

    if intent and intent.confidence > 0.6:  # Confidence threshold
        executor.execute_command_intent(intent)
        return True
    else:
        print(f"No valid command detected or confidence too low: {intent.confidence if intent else 'None'}")
        return False

# Main voice processing loop
def main():
    rclpy.init()
    executor = VoiceCommandExecutor()

    # Initialize voice command processor
    processor = VoiceCommandProcessor()
    vad = VoiceActivityDetector()

    print("Voice command system initialized. Listening for commands...")

    try:
        while rclpy.ok():
            # Record command until silence
            audio_file = record_until_silence(processor, vad)

            # Transcribe audio
            transcript = asyncio.run(transcribe_audio(audio_file))

            if transcript:
                print(f"Heard: {transcript}")

                # Process the command
                success = process_voice_command(transcript, executor)

                if not success:
                    print("Could not understand the command. Please try again.")

            # Small delay before listening again
            import time
            time.sleep(0.5)

    except KeyboardInterrupt:
        print("Shutting down voice command system...")
    finally:
        executor.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Performance Optimization Tips

### API Cost Management

```python
import asyncio
import time
from functools import wraps

class WhisperAPIClient:
    def __init__(self, api_key, rate_limit_per_minute=20):
        self.api_key = api_key
        self.rate_limit_per_minute = rate_limit_per_minute
        self.requests_this_minute = 0
        self.minute_start_time = time.time()

    def rate_limit_decorator(func):
        @wraps(func)
        async def wrapper(self, *args, **kwargs):
            # Check if we need to reset the rate limit counter
            current_time = time.time()
            if current_time - self.minute_start_time >= 60:
                self.requests_this_minute = 0
                self.minute_start_time = current_time

            # Check if we're within rate limit
            if self.requests_this_minute >= self.rate_limit_per_minute:
                sleep_time = 60 - (current_time - self.minute_start_time)
                print(f"Rate limit reached. Sleeping for {sleep_time:.2f} seconds.")
                await asyncio.sleep(sleep_time)
                self.requests_this_minute = 0
                self.minute_start_time = time.time()

            # Increment request counter
            self.requests_this_minute += 1

            # Call the original function
            return await func(self, *args, **kwargs)
        return wrapper

    @rate_limit_decorator
    async def transcribe_audio(self, audio_file_path):
        """
        Rate-limited audio transcription
        """
        openai.api_key = self.api_key
        with open(audio_file_path, "rb") as audio_file:
            transcript = await openai.Audio.atranscribe(
                "whisper-1",
                audio_file,
                response_format="verbose_json",
                timestamp_granularities=["word", "segment"]
            )
        return transcript.text

# Usage
api_client = WhisperAPIClient("your_api_key_here", rate_limit_per_minute=10)
# transcript = await api_client.transcribe_audio("audio.wav")
```

### Local Model Alternative

For better performance and reduced API costs, consider using local Whisper models:

```python
# Install: pip install openai-whisper
import whisper
import torch

class LocalWhisperProcessor:
    def __init__(self, model_size="base"):
        """
        Initialize local Whisper model
        Options: tiny, base, small, medium, large
        """
        print(f"Loading Whisper {model_size} model...")
        self.model = whisper.load_model(model_size)
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = self.model.to(self.device)
        print(f"Model loaded on {self.device}")

    def transcribe_audio(self, audio_path):
        """
        Transcribe audio using local Whisper model
        """
        result = self.model.transcribe(audio_path)
        return result["text"]

    def transcribe_with_timestamps(self, audio_path):
        """
        Transcribe audio with word-level timestamps
        """
        result = self.model.transcribe(audio_path, word_timestamps=True)
        return result

# Example usage
local_processor = LocalWhisperProcessor("base")  # Use "tiny" for faster but less accurate results
transcript = local_processor.transcribe_audio("voice_command.wav")
print(f"Local transcription: {transcript}")
```

## Troubleshooting Common Issues

### Audio Quality Problems

1. **Background Noise**: Use noise cancellation algorithms or higher quality microphones
2. **Low Volume**: Implement automatic gain control to normalize audio levels
3. **Distortion**: Check for clipping in audio recordings and adjust input levels

### API Issues

1. **Rate Limits**: Implement exponential backoff and request queuing
2. **Network Problems**: Add retry logic with timeouts
3. **Authentication**: Verify API key validity and permissions

### Command Recognition Problems

1. **Low Confidence Scores**: Improve audio quality or adjust parsing thresholds
2. **Wrong Commands**: Expand command patterns or use more sophisticated NLP
3. **Response Delays**: Optimize processing pipeline or use streaming recognition

## Hands-on Tutorial: Implementing Your First Voice Command System

Let's implement a complete voice-to-action system:

```python
# Complete implementation combining all components
import asyncio
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_msgs.msg import String
import pyaudio
import wave
import numpy as np
import openai
import re
from datetime import datetime
from enum import Enum
from dataclasses import dataclass
from typing import Dict, Optional

# Import all the classes we defined above
# (In a real implementation, these would be in separate modules)

class VoiceToActionSystem:
    def __init__(self, api_key: str):
        # Initialize components
        self.api_key = api_key
        self.processor = VoiceCommandProcessor()
        self.vad = VoiceActivityDetector()
        self.parser = CommandParser()

        # Initialize ROS 2 if available
        rclpy.init(args=None)
        self.executor_node = VoiceCommandExecutor()

        print("Voice-to-Action system initialized!")

    def process_voice_command(self):
        """
        Complete pipeline: capture audio -> transcribe -> parse -> execute
        """
        try:
            # 1. Capture audio until silence
            print("Listening for voice command...")
            audio_file = record_until_silence(self.processor, self.vad)
            print(f"Audio captured: {audio_file}")

            # 2. Transcribe audio using Whisper
            openai.api_key = self.api_key
            with open(audio_file, "rb") as audio_file_handle:
                transcript = openai.Audio.transcribe("whisper-1", audio_file_handle)

            print(f"Transcribed: {transcript.text}")

            # 3. Parse command intent
            intent = self.parser.parse_command(transcript.text)

            if intent and intent.confidence > 0.5:
                print(f"Command detected: {intent.action.value}")
                print(f"Confidence: {intent.confidence:.2f}")

                # 4. Execute command
                self.executor_node.execute_command_intent(intent)

                return True, intent.action.value, intent.confidence
            else:
                print("No valid command detected")
                return False, None, 0.0

        except Exception as e:
            print(f"Error processing voice command: {e}")
            return False, None, 0.0

    def continuous_listening(self):
        """
        Continuous listening loop
        """
        print("Starting continuous listening mode...")
        print("Say 'quit' to exit the program")

        try:
            while True:
                success, action, confidence = self.process_voice_command()

                if success:
                    print(f"Command '{action}' executed with confidence {confidence:.2f}")
                else:
                    print("Command not understood. Try again.")

                # Brief pause between commands
                import time
                time.sleep(1)

        except KeyboardInterrupt:
            print("\nShutting down voice command system...")

# Example usage
if __name__ == "__main__":
    # Replace with your actual OpenAI API key
    API_KEY = "YOUR_OPENAI_API_KEY_HERE"

    system = VoiceToActionSystem(API_KEY)
    system.continuous_listening()
```

This tutorial demonstrates the complete pipeline for converting voice commands to robot actions using OpenAI Whisper, including audio capture, transcription, natural language processing, and command execution. The system is designed to be robust and efficient for real-world humanoid robot applications.