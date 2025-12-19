---
sidebar_position: 3
title: 'Chapter 2 Exercises'
---

# Chapter 2 Exercises: Cognitive Planning with LLMs

## Exercise 1: Basic LLM Integration with ROS 2

### Objective
Set up a basic LLM integration with ROS 2 that can translate simple natural language instructions into robot actions.

### Instructions
1. Set up OpenAI API access with appropriate credentials
2. Create a ROS 2 node that subscribes to a string topic for high-level instructions
3. Implement LLM call to translate the instruction to an action sequence
4. Publish the action sequence to a plan execution topic
5. Test with simple instructions like "move forward" or "turn left"

### Expected Outcome
A working ROS 2 node that receives natural language commands and outputs structured action plans.

### Assessment Criteria
- LLM integration works correctly with ROS 2
- Simple commands are translated accurately
- Action sequences are properly formatted
- Error handling is implemented
- Response time is within acceptable limits

### Assessment Rubric
- LLM API integration: 20 points
- ROS 2 node implementation: 20 points
- Command translation accuracy: 30 points
- Error handling: 15 points
- Performance: 15 points

## Exercise 2: Advanced Task Decomposition

### Objective
Implement hierarchical task decomposition using LLMs to break complex instructions into primitive robot actions.

### Instructions
1. Create a system that receives complex instructions like "Go to the kitchen and bring me a red cup"
2. Implement LLM-based task decomposition to break this into subtasks
3. Map subtasks to specific ROS 2 action calls
4. Handle dependencies between subtasks
5. Test with multi-step instructions

### Expected Outcome
A system that can decompose complex natural language instructions into sequences of executable robot actions with proper dependency management.

### Assessment Criteria
- Task decomposition accuracy
- Proper handling of task dependencies
- Correct mapping to ROS 2 actions
- Successful execution of multi-step tasks
- Robust error handling

### Assessment Rubric
- Decomposition accuracy: 25 points
- Dependency management: 20 points
- Action mapping: 20 points
- Multi-step execution: 20 points
- Error handling: 15 points

## Exercise 3: Context-Aware Planning

### Objective
Develop a context-aware planning system that considers environmental and situational factors.

### Instructions
1. Implement context collection from sensors and environment
2. Modify the LLM integration to include context in planning
3. Test with instructions that require context awareness (e.g., "Go to the kitchen when no one is around")
4. Implement adaptive planning based on changing context
5. Validate that plans adapt appropriately to context changes

### Expected Outcome
A planning system that incorporates environmental context to generate more appropriate and safe action sequences.

### Assessment Criteria
- Context collection and integration
- Adaptive planning based on context
- Safe behavior in different contexts
- Appropriate response to context changes
- Performance optimization

### Assessment Rubric
- Context integration: 20 points
- Adaptive planning: 25 points
- Safety considerations: 25 points
- Context sensitivity: 15 points
- Performance: 15 points

## Exercise 4: Performance Optimization

### Objective
Optimize the LLM-based planning system for real-time performance and cost efficiency.

### Instructions
1. Implement caching for common instruction patterns
2. Add rate limiting to manage API costs
3. Create a hybrid system with local models for simple tasks
4. Measure and optimize response times
5. Test the system under various load conditions

### Expected Outcome
An optimized planning system that maintains responsiveness while managing costs and reducing latency for common commands.

### Assessment Criteria
- Caching implementation effectiveness
- Rate limiting and cost management
- Hybrid local/cloud model usage
- Performance metrics improvement
- System reliability under load

### Assessment Rubric
- Caching effectiveness: 20 points
- Cost management: 20 points
- Hybrid system implementation: 25 points
- Performance improvements: 20 points
- System reliability: 15 points

## Exercise 5: Error Handling and Fallback Strategies

### Objective
Implement robust error handling and fallback strategies for LLM-based planning.

### Instructions
1. Add error handling for API failures and rate limits
2. Implement fallback strategies for different failure scenarios
3. Create graceful degradation when LLM is unavailable
4. Test error recovery procedures
5. Document error scenarios and handling procedures

### Expected Outcome
A resilient planning system that handles errors gracefully and maintains basic functionality even when LLM services are unavailable.

### Assessment Criteria
- Comprehensive error handling
- Effective fallback strategies
- Graceful degradation
- Error recovery procedures
- Documentation quality

### Assessment Rubric
- Error handling coverage: 25 points
- Fallback strategy effectiveness: 25 points
- Degradation behavior: 20 points
- Recovery procedures: 15 points
- Documentation: 15 points

## Self-Assessment Checklist

After completing these exercises, verify that you can:

- [ ] Integrate LLMs with ROS 2 for cognitive planning
- [ ] Decompose complex instructions into executable action sequences
- [ ] Incorporate environmental context into planning decisions
- [ ] Optimize LLM usage for performance and cost efficiency
- [ ] Implement robust error handling and fallback strategies
- [ ] Validate plan safety and feasibility before execution
- [ ] Handle multi-step tasks with dependencies
- [ ] Adapt plans based on changing environmental conditions

## Solutions Guide

### Exercise 1 Solution Approach
1. Use the basic LLM integration pattern with proper ROS 2 messaging
2. Implement a service client for synchronous LLM calls
3. Create a message converter to map LLM output to ROS 2 action goals
4. Add timeout and retry mechanisms for reliability

### Exercise 2 Solution Approach
1. Use a hierarchical decomposition approach with recursive task breakdown
2. Implement dependency tracking between subtasks
3. Create a task scheduler that respects dependencies
4. Validate action feasibility before execution

### Exercise 3 Solution Approach
1. Integrate sensor data and environmental context into the planning prompt
2. Use context-aware prompts that consider current situation
3. Implement adaptive parameter adjustments based on context
4. Test with various environmental conditions

### Exercise 4 Solution Approach
1. Implement a caching layer with appropriate TTL for common commands
2. Use local models for simple, frequently-used commands
3. Add rate limiting with exponential backoff for API calls
4. Profile performance and optimize bottlenecks

### Exercise 5 Solution Approach
1. Implement comprehensive error detection and classification
2. Create multiple fallback strategies (rule-based, cached, simple defaults)
3. Add circuit breaker patterns for API resilience
4. Test all failure scenarios with appropriate responses

## Further Exploration

1. Experiment with different prompting strategies for improved planning accuracy
2. Implement learning from execution feedback to improve future plans
3. Add multi-modal inputs (vision, audio) to enhance context awareness
4. Explore different LLM architectures for specialized planning tasks
5. Investigate real-time constraint integration for time-sensitive tasks