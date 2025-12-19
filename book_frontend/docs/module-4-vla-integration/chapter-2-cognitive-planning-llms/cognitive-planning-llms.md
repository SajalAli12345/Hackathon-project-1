---
sidebar_position: 2
title: 'Cognitive Planning with LLMs'
---

# Cognitive Planning with LLMs

## Introduction to LLM-Based Cognitive Planning for Robotics

Large Language Models (LLMs) have emerged as powerful tools for cognitive planning in robotics, enabling robots to understand high-level instructions and translate them into executable action sequences. In the context of humanoid robotics, LLMs serve as reasoning engines that can decompose complex tasks, consider environmental constraints, and generate appropriate behavioral sequences.

### Why LLMs for Cognitive Planning?

Traditional robotics planning systems often struggle with ambiguity and require precise, structured inputs. LLMs excel at:

- **Natural Language Understanding**: Processing human-like instructions with inherent ambiguity
- **Common Sense Reasoning**: Applying general world knowledge to planning decisions
- **Flexibility**: Adapting to novel situations without explicit programming
- **Abstraction**: Working at multiple levels of task hierarchy

### LLM-Robotics Integration Approaches

There are several ways to integrate LLMs with robotics systems:

1. **Direct Integration**: LLM directly outputs ROS 2 commands
2. **Structured Output**: LLM outputs structured action plans that are converted to ROS 2 commands
3. **Chain of Thought**: LLM reasons through steps before generating actions
4. **Few-Shot Learning**: Providing examples to guide LLM behavior

## LLM Integration with ROS 2

### Basic Integration Pattern

Here's a foundational approach to integrating LLMs with ROS 2:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from action_msgs.msg import GoalStatus
import openai
import json
import asyncio

class LLMBasedPlanner(Node):
    def __init__(self):
        super().__init__('llm_planner')

        # Publishers and subscribers
        self.instruction_sub = self.create_subscription(
            String, 'high_level_instruction', self.instruction_callback, 10)
        self.action_plan_pub = self.create_publisher(
            String, 'action_plan', 10)

        # LLM configuration
        self.llm_model = "gpt-4-turbo-preview"  # or gpt-3.5-turbo
        self.max_tokens = 500

        # Robot capabilities context
        self.robot_capabilities = {
            "locomotion": ["move_forward", "turn_left", "turn_right", "move_backward"],
            "manipulation": ["pick_up", "place_down", "grasp", "release"],
            "navigation": ["go_to", "avoid_obstacle", "follow_path"],
            "interaction": ["greet", "wave", "nod", "speak"]
        }

        self.get_logger().info("LLM-Based Planner initialized")

    def instruction_callback(self, msg):
        """
        Process high-level instruction and generate action plan
        """
        instruction = msg.data
        self.get_logger().info(f"Received instruction: {instruction}")

        # Generate action plan using LLM
        action_plan = self.generate_action_plan(instruction)

        if action_plan:
            # Publish the action plan
            plan_msg = String()
            plan_msg.data = json.dumps(action_plan)
            self.action_plan_pub.publish(plan_msg)

            self.get_logger().info(f"Published action plan: {action_plan}")
        else:
            self.get_logger().error("Failed to generate action plan")

    def generate_action_plan(self, instruction: str) -> dict:
        """
        Use LLM to generate structured action plan from natural language instruction
        """
        try:
            # Create a detailed prompt for the LLM
            prompt = f"""
            You are a cognitive planning system for a humanoid robot. Given the following high-level instruction,
            generate a structured action plan in JSON format.

            Robot capabilities: {json.dumps(self.robot_capabilities)}

            Instruction: "{instruction}"

            Generate a JSON response with the following structure:
            {{
                "instruction": "Original instruction",
                "plan": [
                    {{
                        "step": 1,
                        "action": "action_name",
                        "parameters": {{"param1": "value1", "param2": "value2"}},
                        "description": "Brief description of what this step does",
                        "estimated_duration": "Estimated time in seconds"
                    }}
                ],
                "reasoning": "Brief explanation of your planning approach",
                "safety_considerations": ["List of safety considerations"]
            }}

            Ensure the action names match the robot capabilities exactly.
            Make the plan as specific and executable as possible.
            Consider humanoid robot constraints and safety.
            """

            response = openai.ChatCompletion.create(
                model=self.llm_model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=self.max_tokens,
                temperature=0.3  # Lower temperature for more consistent outputs
            )

            # Extract the JSON from the response
            response_text = response.choices[0].message.content

            # Find JSON in response (in case LLM adds other text)
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1

            if json_start != -1 and json_end != 0:
                json_str = response_text[json_start:json_end]
                plan = json.loads(json_str)
                return plan
            else:
                self.get_logger().error(f"Could not extract JSON from response: {response_text}")
                return None

        except Exception as e:
            self.get_logger().error(f"Error generating action plan: {e}")
            return None

def main(args=None):
    rclpy.init(args=args)

    planner = LLMBasedPlanner()

    try:
        rclpy.spin(planner)
    except KeyboardInterrupt:
        pass
    finally:
        planner.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Advanced Planning with Chain of Thought

For more complex planning scenarios, we can use a chain-of-thought approach:

```python
class AdvancedLLMPlanner(LLMBasedPlanner):
    def __init__(self):
        super().__init__()

        # Additional subscribers for environmental context
        self.environment_sub = self.create_subscription(
            String, 'environment_context', self.environment_callback, 10)

        self.current_environment = {}

    def environment_callback(self, msg):
        """
        Update environmental context for planning
        """
        try:
            env_data = json.loads(msg.data)
            self.current_environment.update(env_data)
        except json.JSONDecodeError:
            self.get_logger().error("Invalid environment context format")

    def generate_advanced_plan(self, instruction: str) -> dict:
        """
        Generate plan using chain-of-thought reasoning with environmental context
        """
        try:
            prompt = f"""
            You are an advanced cognitive planning system for a humanoid robot operating in the following environment:

            Current Environment: {json.dumps(self.current_environment)}
            Robot Capabilities: {json.dumps(self.robot_capabilities)}

            Instruction: "{instruction}"

            Perform chain-of-thought reasoning:
            1. Analyze the instruction and identify the goal
            2. Consider environmental constraints and safety requirements
            3. Decompose the task into logical steps
            4. Generate specific actions for each step
            5. Consider potential contingencies

            Respond with a structured JSON plan:
            {{
                "original_instruction": "{instruction}",
                "environment_context": {json.dumps(self.current_environment)},
                "reasoning_process": [
                    {{
                        "step": "analysis",
                        "description": "Analysis of the instruction and goal"
                    }},
                    {{
                        "step": "environmental_considerations",
                        "description": "Considerations about the current environment"
                    }},
                    {{
                        "step": "task_decomposition",
                        "description": "How the task is broken down"
                    }},
                    {{
                        "step": "action_generation",
                        "description": "Specific actions generated"
                    }}
                ],
                "action_plan": [
                    {{
                        "step_id": 1,
                        "action_type": "locomotion|manipulation|navigation|interaction",
                        "action": "specific_action_name",
                        "parameters": {{"param1": "value1"}},
                        "preconditions": ["conditions that must be met"],
                        "postconditions": ["expected outcomes"],
                        "safety_checks": ["safety verifications to perform"],
                        "estimated_duration": 5.0
                    }}
                ],
                "contingency_plans": [
                    {{
                        "trigger_condition": "what causes this contingency",
                        "alternative_plan": "what to do instead",
                        "fallback_actions": ["actions to take"]
                    }}
                ],
                "success_criteria": ["how to verify task completion"],
                "confidence_score": 0.8
            }}
            """

            response = openai.ChatCompletion.create(
                model=self.llm_model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=self.max_tokens,
                temperature=0.2  # Even lower for consistency
            )

            response_text = response.choices[0].message.content
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1

            if json_start != -1 and json_end != 0:
                json_str = response_text[json_start:json_end]
                plan = json.loads(json_str)

                # Validate the plan structure
                if self.validate_plan_structure(plan):
                    return plan
                else:
                    self.get_logger().error("Generated plan has invalid structure")
                    return None
            else:
                self.get_logger().error(f"Could not extract JSON from response: {response_text}")
                return None

        except Exception as e:
            self.get_logger().error(f"Error generating advanced plan: {e}")
            return None

    def validate_plan_structure(self, plan: dict) -> bool:
        """
        Validate that the generated plan has the expected structure
        """
        required_fields = ["original_instruction", "action_plan", "success_criteria"]
        for field in required_fields:
            if field not in plan:
                return False

        if not isinstance(plan["action_plan"], list):
            return False

        # Validate action plan items
        for action in plan["action_plan"]:
            if not isinstance(action, dict):
                return False
            required_action_fields = ["step_id", "action", "parameters"]
            for field in required_action_fields:
                if field not in action:
                    return False

        return True
```

## Task Decomposition and Planning

### Hierarchical Task Decomposition

LLMs excel at breaking down complex tasks hierarchically. Here's an approach to hierarchical planning:

```python
class HierarchicalPlanner(AdvancedLLMPlanner):
    def __init__(self):
        super().__init__()
        self.task_hierarchy = {}

    def decompose_task(self, high_level_task: str) -> dict:
        """
        Decompose high-level task into hierarchical subtasks
        """
        prompt = f"""
        You are a hierarchical task decomposition system for humanoid robotics.

        Task: "{high_level_task}"

        Decompose this task into a hierarchical structure with:
        - High-level goals
        - Mid-level subtasks
        - Low-level primitive actions

        Robot capabilities: {json.dumps(self.robot_capabilities)}

        Respond with a hierarchical JSON structure:
        {{
            "root_task": "{high_level_task}",
            "decomposition": {{
                "level_1_goals": [
                    {{
                        "id": "goal_1",
                        "description": "High-level goal description",
                        "subtasks": ["subtask_1", "subtask_2"]
                    }}
                ],
                "level_2_subtasks": [
                    {{
                        "id": "subtask_1",
                        "description": "Mid-level subtask description",
                        "primitive_actions": ["action_1", "action_2"]
                    }}
                ],
                "level_3_primitives": [
                    {{
                        "id": "action_1",
                        "action_type": "locomotion|manipulation|navigation|interaction",
                        "action_name": "specific_robot_action",
                        "parameters": {{"param1": "value1"}},
                        "dependencies": ["other_actions_that_must_complete_first"]
                    }}
                ]
            }},
            "execution_order": [
                {{
                    "step": 1,
                    "action_id": "action_1",
                    "condition": "condition_for_execution"
                }}
            ],
            "coordination_requirements": [
                "what needs to be coordinated between subtasks"
            ]
        }}
        """

        try:
            response = openai.ChatCompletion.create(
                model=self.llm_model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=self.max_tokens,
                temperature=0.2
            )

            response_text = response.choices[0].message.content
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1

            if json_start != -1 and json_end != 0:
                json_str = response_text[json_start:json_end]
                hierarchy = json.loads(json_str)
                return hierarchy
            else:
                return None
        except Exception as e:
            self.get_logger().error(f"Error decomposing task: {e}")
            return None

    def execute_hierarchical_plan(self, hierarchy: dict):
        """
        Execute the hierarchical plan respecting dependencies and coordination
        """
        # Flatten the hierarchy into an executable sequence
        execution_sequence = self.flatten_hierarchy(hierarchy)

        # Execute each action in sequence
        for step in execution_sequence:
            action_id = step["action_id"]
            condition = step.get("condition", "always")

            if self.evaluate_condition(condition):
                self.execute_primitive_action(action_id, hierarchy)
            else:
                self.get_logger().info(f"Skipping action {action_id} due to condition: {condition}")

    def flatten_hierarchy(self, hierarchy: dict) -> list:
        """
        Convert hierarchical structure to execution sequence respecting dependencies
        """
        # This is a simplified version - a full implementation would handle complex dependencies
        execution_sequence = []

        for step in hierarchy.get("execution_order", []):
            execution_sequence.append(step)

        return execution_sequence

    def evaluate_condition(self, condition: str) -> bool:
        """
        Evaluate execution condition
        """
        # Simplified condition evaluation - in practice this would be more complex
        if condition == "always":
            return True
        # Add more complex condition evaluation as needed
        return True
```

### Context-Aware Planning

Humanoid robots need to consider context in their planning:

```python
class ContextAwarePlanner(HierarchicalPlanner):
    def __init__(self):
        super().__init__()
        self.context_model = {
            "temporal_context": {},  # Time-based context
            "spatial_context": {},   # Location-based context
            "social_context": {},    # Human interaction context
            "task_context": {}       # Previous task context
        }

    def update_context(self, context_type: str, context_data: dict):
        """
        Update context information for planning
        """
        if context_type in self.context_model:
            self.context_model[context_type].update(context_data)
        else:
            self.context_model[context_type] = context_data

    def generate_context_aware_plan(self, instruction: str) -> dict:
        """
        Generate plan considering multiple contextual factors
        """
        prompt = f"""
        You are a context-aware cognitive planning system for a humanoid robot.

        Current Context:
        - Temporal: {json.dumps(self.context_model['temporal_context'])}
        - Spatial: {json.dumps(self.context_model['spatial_context'])}
        - Social: {json.dumps(self.context_model['social_context'])}
        - Task: {json.dumps(self.context_model['task_context'])}

        Robot Capabilities: {json.dumps(self.robot_capabilities)}
        Current Environment: {json.dumps(self.current_environment)}

        Instruction: "{instruction}"

        Generate a context-aware plan that considers:
        1. Temporal constraints and timing
        2. Spatial relationships and navigation requirements
        3. Social appropriateness and human interaction
        4. Task history and ongoing objectives

        Respond with a detailed JSON plan including context considerations:
        {{
            "instruction": "{instruction}",
            "context_considerations": {{
                "temporal_factors": ["factors related to time"],
                "spatial_factors": ["factors related to location"],
                "social_factors": ["factors related to human interaction"],
                "task_factors": ["factors related to task history"]
            }},
            "action_plan": [
                {{
                    "step_id": 1,
                    "action": "action_name",
                    "parameters": {{"param1": "value1"}},
                    "context_dependencies": ["contextual factors that affect this action"],
                    "adaptive_parameters": {{
                        "adjustment_reasoning": "why parameters are adjusted based on context",
                        "adjusted_values": {{"param1": "new_value"}}
                    }}
                }}
            ],
            "monitoring_requirements": [
                {{
                    "monitor_target": "what to monitor",
                    "monitor_frequency": "how often",
                    "response_action": "what to do if condition changes"
                }}
            ]
        }}
        """

        try:
            response = openai.ChatCompletion.create(
                model=self.llm_model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=self.max_tokens,
                temperature=0.2
            )

            response_text = response.choices[0].message.content
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1

            if json_start != -1 and json_end != 0:
                json_str = response_text[json_start:json_end]
                plan = json.loads(json_str)
                return plan
            else:
                return None
        except Exception as e:
            self.get_logger().error(f"Error generating context-aware plan: {e}")
            return None
```

## Instruction to Action Sequence Translation

### Natural Language Understanding Pipeline

Converting natural language to action sequences requires sophisticated NLU:

```python
import spacy
from typing import List, Tuple

class InstructionToActionTranslator:
    def __init__(self):
        # Load spaCy model for NLP processing
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("spaCy English model not found. Install with: python -m spacy download en_core_web_sm")
            self.nlp = None

        # Define action vocabularies
        self.action_vocabularies = {
            "locomotion": ["move", "go", "walk", "step", "advance", "retreat", "approach", "depart"],
            "manipulation": ["pick", "grab", "take", "lift", "place", "put", "set", "release", "hold"],
            "navigation": ["navigate", "find", "locate", "go_to", "reach", "arrive", "path", "route"],
            "interaction": ["greet", "hello", "hi", "wave", "nod", "speak", "talk", "communicate"]
        }

        # Object categories
        self.object_categories = {
            "furniture": ["table", "chair", "desk", "couch", "bed", "shelf"],
            "objects": ["cup", "bottle", "ball", "book", "phone", "keys", "toy"],
            "locations": ["kitchen", "living_room", "bedroom", "office", "hallway", "bathroom"]
        }

    def parse_instruction(self, instruction: str) -> dict:
        """
        Parse natural language instruction into structured components
        """
        if not self.nlp:
            return self.simple_parse(instruction)

        doc = self.nlp(instruction)

        # Extract components using NLP
        action = self.extract_action(doc)
        objects = self.extract_objects(doc)
        locations = self.extract_locations(doc)
        parameters = self.extract_parameters(doc)

        return {
            "raw_instruction": instruction,
            "parsed_components": {
                "action": action,
                "objects": objects,
                "locations": locations,
                "parameters": parameters
            },
            "confidence": self.calculate_parse_confidence(doc)
        }

    def extract_action(self, doc) -> dict:
        """
        Extract action from parsed document
        """
        for token in doc:
            if token.pos_ in ["VERB"] and token.lemma_ in [word for category in self.action_vocabularies.values() for word in category]:
                # Determine action category
                for category, words in self.action_vocabularies.items():
                    if token.lemma_ in words:
                        return {
                            "verb": token.lemma_,
                            "category": category,
                            "full_token": token.text
                        }
        return None

    def extract_objects(self, doc) -> List[dict]:
        """
        Extract objects from parsed document
        """
        objects = []
        for token in doc:
            if token.pos_ in ["NOUN", "PROPN"]:
                # Check if this is an object we recognize
                for category, words in self.object_categories.items():
                    if token.lemma_.lower() in [w.lower() for w in words]:
                        objects.append({
                            "name": token.text,
                            "category": category,
                            "lemma": token.lemma_
                        })
        return objects

    def extract_locations(self, doc) -> List[str]:
        """
        Extract location references from parsed document
        """
        locations = []
        for ent in doc.ents:
            if ent.label_ in ["GPE", "LOC", "FAC"]:  # Geopolitical entity, Location, Facility
                locations.append(ent.text)

        # Also check our predefined locations
        for token in doc:
            if token.lemma_.lower() in [w.lower() for w in self.object_categories["locations"]]:
                locations.append(token.text)

        return list(set(locations))  # Remove duplicates

    def extract_parameters(self, doc) -> dict:
        """
        Extract numerical and qualitative parameters
        """
        parameters = {}

        for token in doc:
            if token.pos_ == "NUM":
                # Look for associated qualifiers
                for child in token.children:
                    if child.dep_ == "unit":
                        parameters[child.text] = float(token.text)
                    elif child.dep_ == "compound":
                        parameters[child.text] = float(token.text)

        # Extract adverbs that might be parameters
        for token in doc:
            if token.pos_ == "ADV":
                if token.lemma_ in ["slowly", "quickly", "carefully", "gently"]:
                    parameters["speed_modifier"] = token.lemma_

        return parameters

    def calculate_parse_confidence(self, doc) -> float:
        """
        Calculate confidence in the parse result
        """
        # Simple confidence calculation - in practice this would be more sophisticated
        if not doc:
            return 0.0

        # Count recognized components
        recognized_actions = sum(1 for token in doc if token.lemma_ in [w for cat in self.action_vocabularies.values() for w in cat])
        recognized_entities = len([ent for ent in doc.ents if ent.label_ in ["GPE", "LOC", "FAC"]])
        recognized_objects = sum(1 for token in doc if token.lemma_.lower() in [w.lower() for cat in self.object_categories.values() for w in cat])

        total_tokens = len([token for token in doc if not token.is_punct])

        if total_tokens == 0:
            return 0.0

        confidence = (recognized_actions + recognized_entities + recognized_objects) / total_tokens
        return min(confidence, 1.0)

    def simple_parse(self, instruction: str) -> dict:
        """
        Fallback simple parsing if spaCy is not available
        """
        instruction_lower = instruction.lower()

        # Extract action
        action = None
        for category, verbs in self.action_vocabularies.items():
            for verb in verbs:
                if verb in instruction_lower:
                    action = {"verb": verb, "category": category}
                    break
            if action:
                break

        # Extract objects and locations
        objects = []
        locations = []

        for obj_cat, obj_list in self.object_categories.items():
            for obj in obj_list:
                if obj in instruction_lower:
                    if obj_cat == "locations":
                        locations.append(obj)
                    else:
                        objects.append({"name": obj, "category": obj_cat})

        return {
            "raw_instruction": instruction,
            "parsed_components": {
                "action": action,
                "objects": objects,
                "locations": locations,
                "parameters": {}
            },
            "confidence": 0.5  # Lower confidence for simple parsing
        }

# Integration with the planner
class LLMWithNLUIntegration(ContextAwarePlanner):
    def __init__(self):
        super().__init__()
        self.nlu_translator = InstructionToActionTranslator()

    def generate_plan_from_instruction(self, instruction: str) -> dict:
        """
        Generate plan using both LLM and NLU components
        """
        # First, parse the instruction using NLU
        parsed_instruction = self.nlu_translator.parse_instruction(instruction)

        # Use the parsed components to guide LLM planning
        return self.generate_context_aware_plan_with_parsed_input(
            instruction, parsed_instruction
        )

    def generate_context_aware_plan_with_parsed_input(
        self,
        original_instruction: str,
        parsed_instruction: dict
    ) -> dict:
        """
        Generate plan using both original instruction and parsed components
        """
        prompt = f"""
        You are a context-aware cognitive planning system for a humanoid robot.

        Original Instruction: "{original_instruction}"

        Parsed Components:
        - Action: {parsed_instruction['parsed_components']['action']}
        - Objects: {parsed_instruction['parsed_components']['objects']}
        - Locations: {parsed_instruction['parsed_components']['locations']}
        - Parameters: {parsed_instruction['parsed_components']['parameters']}
        - Parse Confidence: {parsed_instruction['confidence']}

        Current Context:
        - Temporal: {json.dumps(self.context_model['temporal_context'])}
        - Spatial: {json.dumps(self.context_model['spatial_context'])}
        - Social: {json.dumps(self.context_model['social_context'])}
        - Task: {json.dumps(self.context_model['task_context'])}

        Robot Capabilities: {json.dumps(self.robot_capabilities)}
        Current Environment: {json.dumps(self.current_environment)}

        Generate a detailed action plan that leverages the parsed understanding
        of the instruction while considering all contextual factors.

        Ensure the plan is specific, executable, and safe.

        Respond in the same JSON format as before, but with enhanced consideration
        of the parsed instruction components.
        """

        try:
            response = openai.ChatCompletion.create(
                model=self.llm_model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=self.max_tokens,
                temperature=0.2
            )

            response_text = response.choices[0].message.content
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1

            if json_start != -1 and json_end != 0:
                json_str = response_text[json_start:json_end]
                plan = json.loads(json_str)
                return plan
            else:
                return None
        except Exception as e:
            self.get_logger().error(f"Error generating plan with parsed input: {e}")
            return None
```

## Performance Optimization Techniques

### Caching and Optimization

LLMs can be expensive and slow. Here are optimization techniques:

```python
import hashlib
import pickle
from datetime import datetime, timedelta
import os

class OptimizedLLMPlanner(LLMWithNLUIntegration):
    def __init__(self, cache_dir="./llm_cache"):
        super().__init__()

        self.cache_dir = cache_dir
        self.cache_ttl = timedelta(hours=24)  # Cache TTL: 24 hours

        # Create cache directory if it doesn't exist
        os.makedirs(cache_dir, exist_ok=True)

        # Rate limiting
        self.request_times = []
        self.max_requests_per_minute = 10  # Adjust based on your API plan

    def generate_action_plan(self, instruction: str) -> dict:
        """
        Generate action plan with caching and rate limiting
        """
        # Check cache first
        cached_result = self.check_cache(instruction)
        if cached_result:
            self.get_logger().info("Retrieved plan from cache")
            return cached_result

        # Check rate limit
        if not self.check_rate_limit():
            self.get_logger().warn("Rate limit exceeded, using fallback or waiting")
            # Implement fallback strategy or wait
            return self.generate_simple_plan(instruction)

        # Generate new plan
        plan = super().generate_action_plan(instruction)

        # Cache the result
        if plan:
            self.cache_result(instruction, plan)

        return plan

    def check_cache(self, instruction: str) -> dict:
        """
        Check if we have a cached result for this instruction
        """
        cache_key = self.get_cache_key(instruction)
        cache_file = os.path.join(self.cache_dir, f"{cache_key}.pkl")

        if os.path.exists(cache_file):
            try:
                with open(cache_file, 'rb') as f:
                    cached_data = pickle.load(f)

                # Check if cache is still valid
                if datetime.now() - cached_data['timestamp'] < self.cache_ttl:
                    return cached_data['result']
                else:
                    # Cache expired, remove file
                    os.remove(cache_file)
            except Exception as e:
                self.get_logger().error(f"Error reading cache: {e}")

        return None

    def cache_result(self, instruction: str, result: dict):
        """
        Cache the result for future use
        """
        try:
            cache_key = self.get_cache_key(instruction)
            cache_file = os.path.join(self.cache_dir, f"{cache_key}.pkl")

            cache_data = {
                'instruction': instruction,
                'result': result,
                'timestamp': datetime.now()
            }

            with open(cache_file, 'wb') as f:
                pickle.dump(cache_data, f)
        except Exception as e:
            self.get_logger().error(f"Error caching result: {e}")

    def get_cache_key(self, instruction: str) -> str:
        """
        Generate a cache key for the instruction
        """
        return hashlib.md5(instruction.encode()).hexdigest()

    def check_rate_limit(self) -> bool:
        """
        Check if we're within rate limits
        """
        now = datetime.now()

        # Remove old requests
        self.request_times = [req_time for req_time in self.request_times
                              if now - req_time < timedelta(minutes=1)]

        # Check if we're under the limit
        if len(self.request_times) < self.max_requests_per_minute:
            self.request_times.append(now)
            return True
        else:
            return False

    def generate_simple_plan(self, instruction: str) -> dict:
        """
        Fallback plan generation for rate limit scenarios
        """
        # Implement a simpler, faster planning approach
        # This could use rule-based planning or pre-defined templates
        return {
            "instruction": instruction,
            "plan": [
                {
                    "step": 1,
                    "action": "fallback_action",
                    "parameters": {"instruction": instruction},
                    "description": "Simple fallback action due to rate limiting",
                    "estimated_duration": 1.0
                }
            ],
            "reasoning": "Using fallback due to rate limiting",
            "safety_considerations": ["Proceed with caution"]
        }

### Local Model Integration

For performance-critical applications, consider local models:

```python
class HybridLLMPlanner(OptimizedLLMPlanner):
    def __init__(self, use_local_model=True):
        super().__init__()

        self.use_local_model = use_local_model
        self.local_model = None

        if use_local_model:
            self.initialize_local_model()

    def initialize_local_model(self):
        """
        Initialize a local model for common planning tasks
        """
        try:
            # For this example, we'll use a simple rule-based system
            # In practice, you might use a lightweight local LLM like DistilGPT-2
            self.local_model = self.rule_based_planner
            self.get_logger().info("Local rule-based planner initialized")
        except Exception as e:
            self.get_logger().error(f"Could not initialize local model: {e}")
            self.local_model = None

    def rule_based_planner(self, instruction: str) -> dict:
        """
        Simple rule-based planning for common tasks
        """
        instruction_lower = instruction.lower()

        # Common patterns
        if "move forward" in instruction_lower or "go forward" in instruction_lower:
            return {
                "instruction": instruction,
                "plan": [
                    {
                        "step": 1,
                        "action": "move_forward",
                        "parameters": {"distance": 1.0, "speed": 0.5},
                        "description": "Move robot forward by 1 meter",
                        "estimated_duration": 2.0
                    }
                ],
                "reasoning": "Simple forward movement command detected",
                "safety_considerations": ["Check for obstacles before moving"]
            }
        elif "turn left" in instruction_lower:
            return {
                "instruction": instruction,
                "plan": [
                    {
                        "step": 1,
                        "action": "turn_left",
                        "parameters": {"angle": 90, "speed": 0.3},
                        "description": "Turn robot left by 90 degrees",
                        "estimated_duration": 3.0
                    }
                ],
                "reasoning": "Left turn command detected",
                "safety_considerations": ["Ensure clear space for turning"]
            }
        elif "turn right" in instruction_lower:
            return {
                "instruction": instruction,
                "plan": [
                    {
                        "step": 1,
                        "action": "turn_right",
                        "parameters": {"angle": 90, "speed": 0.3},
                        "description": "Turn robot right by 90 degrees",
                        "estimated_duration": 3.0
                    }
                ],
                "reasoning": "Right turn command detected",
                "safety_considerations": ["Ensure clear space for turning"]
            }
        elif "stop" in instruction_lower:
            return {
                "instruction": instruction,
                "plan": [
                    {
                        "step": 1,
                        "action": "stop",
                        "parameters": {},
                        "description": "Stop all robot motion",
                        "estimated_duration": 0.5
                    }
                ],
                "reasoning": "Stop command detected",
                "safety_considerations": ["Robot will halt all movement"]
            }
        else:
            # For complex instructions, defer to cloud LLM
            return None

    def generate_action_plan(self, instruction: str) -> dict:
        """
        Generate action plan using hybrid approach
        """
        # Try local model first for simple commands
        if self.local_model:
            local_plan = self.local_model(instruction)
            if local_plan:
                # Simple command handled locally, return immediately
                self.get_logger().info("Handled simple command with local planner")
                return local_plan

        # For complex commands, use cloud LLM with optimization
        return super().generate_action_plan(instruction)
```

## Troubleshooting Common Issues

### API and Performance Issues

```python
class ResilientLLMPlanner(HybridLLMPlanner):
    def __init__(self):
        super().__init__()
        self.fallback_strategies = [
            self.use_cached_result,
            self.use_local_model_fallback,
            self.use_rule_based_fallback,
            self.request_retry
        ]

    async def generate_action_plan_with_resilience(self, instruction: str) -> dict:
        """
        Generate action plan with multiple fallback strategies
        """
        for i, strategy in enumerate(self.fallback_strategies):
            try:
                result = await strategy(instruction)
                if result:
                    self.get_logger().info(f"Plan generated using strategy {i+1}")
                    return result
            except Exception as e:
                self.get_logger().warn(f"Strategy {i+1} failed: {e}")
                continue

        # If all strategies fail, return error indication
        return {
            "error": "Could not generate plan with any available strategy",
            "instruction": instruction,
            "fallback_suggestions": [
                "Try rephrasing the instruction",
                "Check API connectivity",
                "Verify robot capabilities",
                "Use simpler command structure"
            ]
        }

    async def use_cached_result(self, instruction: str) -> dict:
        """
        Try to use cached result
        """
        cached = self.check_cache(instruction)
        if cached:
            return cached
        return None

    async def use_local_model_fallback(self, instruction: str) -> dict:
        """
        Use local model for simple commands
        """
        if self.local_model:
            return self.local_model(instruction)
        return None

    async def use_rule_based_fallback(self, instruction: str) -> dict:
        """
        Use rule-based system for common patterns
        """
        # Implement simple rule-based fallback
        return self.rule_based_planner(instruction)

    async def request_retry(self, instruction: str) -> dict:
        """
        Retry with exponential backoff
        """
        import asyncio

        delays = [1, 2, 4, 8]  # Exponential backoff delays in seconds

        for delay in delays:
            try:
                await asyncio.sleep(delay)
                return super().generate_action_plan(instruction)
            except Exception as e:
                self.get_logger().warn(f"Retry failed after {delay}s: {e}")
                continue

        return None
```

## Comparison Guidelines: Different LLM Approaches

### OpenAI vs Open-Source Models

When implementing LLM-based cognitive planning, you have several options:

1. **OpenAI GPT Models**: Highly capable, well-documented, but costly and requires internet connectivity
2. **Open-Source Models**: Cost-effective, can run locally, but may require more tuning
3. **Hybrid Approaches**: Use local models for common tasks, cloud models for complex reasoning

### Performance vs Cost Trade-offs

```python
class LLMComparisonGuide:
    """
    Guidelines for comparing different LLM approaches for robotic planning
    """

    @staticmethod
    def compare_models():
        comparison_table = """
        | Model Type | Cost | Latency | Capabilities | Reliability | Use Case |
        |------------|------|---------|--------------|-------------|----------|
        | OpenAI GPT-4 | High | Medium | Very High | Very High | Complex reasoning, high accuracy needed |
        | OpenAI GPT-3.5 | Medium | Low | High | High | Balanced performance and cost |
        | Local Llama 2 | Very Low | Very Low | Medium | Medium | Privacy, offline operation |
        | DistilGPT-2 | Low | Very Low | Low-Medium | Medium | Simple tasks, fast response |
        | Rule-based | Very Low | Very Low | Low | Very High | Deterministic, safety-critical tasks |
        """

        return comparison_table

    @staticmethod
    def best_practices():
        best_practices_list = [
            "Use hybrid approach: local models for common tasks, cloud for complex reasoning",
            "Implement caching for frequently used instructions",
            "Design fallback strategies for API failures",
            "Optimize prompts to reduce token usage and cost",
            "Implement rate limiting to manage API quotas",
            "Validate LLM outputs before executing robot actions",
            "Provide human oversight for safety-critical operations",
            "Consider model drift and retraining needs",
            "Document limitations and expected behavior clearly"
        ]

        return best_practices_list
```

This comprehensive implementation covers the key aspects of LLM-based cognitive planning for humanoid robotics, including integration with ROS 2, task decomposition, natural language processing, performance optimization, and troubleshooting approaches.