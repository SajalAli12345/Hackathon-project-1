---
sidebar_position: 3
title: 'Chapter 1 Exercises'
---

# Chapter 1 Exercises: Voice-to-Action with OpenAI Whisper

## Exercise 1: Basic Whisper Setup

### Objective
Set up OpenAI Whisper API and test basic transcription functionality for humanoid robot voice commands.

### Instructions
1. Obtain OpenAI API key and configure Whisper access
2. Record a simple voice command (e.g., "Move forward" or "Turn left")
3. Transcribe the audio using OpenAI Whisper API
4. Verify the transcription accuracy
5. Measure the response time from audio input to text output

### Expected Outcome
A working Whisper transcription system that accurately converts voice commands to text with less than 2 seconds response time.

### Assessment Criteria
- Whisper API is properly configured
- Audio recording functionality works
- Transcription accuracy is above 90%
- Response time is within performance targets
- Error handling is implemented

### Assessment Rubric
- API configuration: 20 points
- Audio recording: 20 points
- Transcription accuracy: 30 points
- Performance: 20 points
- Error handling: 10 points

## Exercise 2: Voice Command Processing Pipeline

### Objective
Create a complete voice command processing pipeline that converts speech to structured robot commands.

### Instructions
1. Set up audio input from microphone
2. Implement voice activity detection to trigger recording
3. Process recorded audio with Whisper for transcription
4. Parse the transcribed text into structured commands
5. Log command execution results

### Expected Outcome
A complete pipeline that listens for voice commands, processes them through Whisper, and generates structured robot commands.

### Assessment Criteria
- Voice activity detection works reliably
- Transcription maintains quality across different speaking patterns
- Command parsing extracts correct intents
- Pipeline handles errors gracefully
- Performance meets real-time requirements

### Assessment Rubric
- Voice detection: 25 points
- Transcription quality: 25 points
- Command parsing: 30 points
- Error handling: 20 points

## Exercise 3: Natural Language to Robot Command Mapping

### Objective
Implement a system that converts natural language commands to specific robot actions.

### Instructions
1. Create a command parser that recognizes various ways to express the same intent
2. Map recognized intents to specific robot actions (move forward, turn, pick up, etc.)
3. Handle parameter extraction (object names, locations, quantities)
4. Implement confidence scoring for command recognition
5. Test with various phrasings of the same command

### Expected Outcome
A flexible command parser that understands multiple ways to express robot commands and converts them to structured actions.

### Assessment Criteria
- Multiple command variations are recognized
- Parameters are extracted correctly
- Confidence scoring is accurate
- False positive rate is low
- System handles ambiguous commands appropriately

### Assessment Rubric
- Command recognition: 30 points
- Parameter extraction: 25 points
- Confidence scoring: 20 points
- Ambiguity handling: 25 points

## Exercise 4: Performance Optimization

### Objective
Optimize the voice processing pipeline for real-time performance on student hardware.

### Instructions
1. Measure current pipeline performance (latency, CPU usage, memory consumption)
2. Implement rate limiting for API calls to manage costs
3. Add local processing for basic commands to reduce latency
4. Optimize audio preprocessing for faster command detection
5. Test performance on different hardware configurations

### Expected Outcome
An optimized pipeline that maintains responsiveness while managing API costs and reducing latency for common commands.

### Assessment Criteria
- Latency is reduced for common commands
- API usage is within rate limits
- Local processing is implemented for basic commands
- Performance is measured and documented
- System remains responsive under load

### Assessment Rubric
- Latency optimization: 25 points
- API cost management: 25 points
- Local processing implementation: 25 points
- Performance measurement: 25 points

## Exercise 5: Advanced Voice Command Scenarios

### Objective
Implement handling for complex voice commands with multiple steps or conditional logic.

### Instructions
1. Create a system that can handle multi-step commands (e.g., "Go to kitchen and bring me a cup")
2. Implement conditional command execution (e.g., "If the door is open, go through it")
3. Add support for command modifiers (e.g., "slowly move forward" vs "quickly move forward")
4. Test with complex, natural language commands
5. Document edge cases and error handling

### Expected Outcome
A sophisticated command processing system that can handle complex, multi-step voice commands with conditional logic and modifiers.

### Assessment Criteria
- Multi-step command processing works correctly
- Conditional logic is implemented properly
- Command modifiers are recognized and applied
- Complex commands are parsed accurately
- Edge cases are handled appropriately

### Assessment Rubric
- Multi-step processing: 25 points
- Conditional logic: 25 points
- Command modifiers: 20 points
- Complex command parsing: 20 points
- Edge case handling: 10 points

## Self-Assessment Checklist

After completing these exercises, verify that you can:

- [ ] Configure OpenAI Whisper API for voice command processing
- [ ] Implement voice activity detection and audio capture
- [ ] Process natural language commands and extract intents
- [ ] Optimize performance for real-time applications
- [ ] Handle complex, multi-step voice commands
- [ ] Implement error handling and fallback behaviors
- [ ] Measure and document system performance

## Solutions Guide

### Exercise 1 Solution Approach
1. Follow OpenAI API setup guide to configure authentication
2. Use PyAudio for audio capture and file saving
3. Test with various voice commands to verify accuracy
4. Time the complete process from audio start to text output

### Exercise 2 Solution Approach
1. Implement VAD using energy-based detection algorithms
2. Integrate Whisper API calls with error handling
3. Set up continuous listening loop with silence detection
4. Log all processing steps for debugging

### Exercise 3 Solution Approach
1. Create regular expression patterns for different command types
2. Implement parameter extraction using named groups
3. Add confidence scoring based on pattern match strength
4. Test with various phrasings to validate flexibility

### Exercise 4 Solution Approach
1. Use time.time() to measure processing steps
2. Implement token bucket algorithm for rate limiting
3. Use local keyword spotting for wake word detection
4. Profile on different hardware configurations

### Exercise 5 Solution Approach
1. Implement command queue for multi-step execution
2. Add conditional evaluation engine
3. Create modifier parsing system
4. Test with complex natural language examples

## Next Steps

Once you've completed these exercises, you'll have a solid foundation in voice-to-action conversion using OpenAI Whisper for humanoid robotics applications. You can now move on to Chapter 2 to learn about cognitive planning with LLMs.