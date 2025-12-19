---
title: "Exercises - Chapter 2"
---

# Exercises: Chapter 2 - Python Agents with rclpy

## Overview

This page contains hands-on exercises to practice using rclpy for connecting AI logic to robot actions. Complete these exercises to reinforce your understanding of Python ROS 2 development.

## Exercise 1: Basic Publisher-Subscriber

### Objective
Create a simple publisher and subscriber in Python that communicate with each other.

### Instructions
1. Create a publisher node that publishes the current time in seconds to a topic called `/current_time`
2. Create a subscriber node that subscribes to `/current_time` and logs the received time
3. Run both nodes and verify they communicate properly

### Code Template
```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import time

# Publisher node code here

# Subscriber node code here

def main(args=None):
    rclpy.init(args=args)
    # Create and run nodes
    rclpy.spin()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Expected Outcome
You should see the subscriber receiving and logging the time published by the publisher node.

## Exercise 2: Simple Service

### Objective
Create a service that converts temperatures between Celsius and Fahrenheit.

### Instructions
1. Create a service server that accepts a temperature value and conversion type (C to F or F to C)
2. Create a service client that calls the service with different temperature values
3. Test the service with various inputs

### Requirements
- Service should handle both C→F and F→C conversions
- Use appropriate message types
- Handle invalid inputs gracefully

### Expected Outcome
The service client should receive correct temperature conversions from the server.

## Exercise 3: AI Decision Node

### Objective
Create a node that implements simple AI logic to make decisions based on sensor input.

### Scenario
Create a robot that navigates a room and avoids obstacles based on distance sensor readings.

### Instructions
1. Create a node that subscribes to a `/distance_sensor` topic (Float32 messages)
2. Implement logic to decide robot movement based on distance:
   - If distance < 0.5m: turn right
   - If distance > 0.5m: move forward
3. Publish movement commands to `/cmd_vel` (Twist messages)

### Expected Outcome
The robot should navigate while avoiding obstacles based on sensor input.

## Exercise 4: Parameter Configuration

### Objective
Create a node that uses parameters to configure its behavior.

### Instructions
1. Create a node that publishes customizable messages
2. Add parameters for:
   - Message content
   - Publish rate (Hz)
   - Maximum message count (before stopping)
3. Use `ros2 param` commands to change parameters at runtime

### Commands to Try
```bash
# Change parameter while node is running
ros2 param set /your_node_name param_name new_value

# List all parameters
ros2 param list

# Get parameter value
ros2 param get /your_node_name param_name
```

### Expected Outcome
You should be able to change the node's behavior by modifying parameters without restarting it.

## Exercise 5: Multiple Topics

### Objective
Create a node that subscribes to multiple topics and publishes to multiple topics.

### Scenario
Create a "robot controller" that:
- Subscribes to `/joystick` (for manual control)
- Subscribes to `/ai_commands` (for autonomous control)
- Subscribes to `/safety_status` (to check if safe to move)
- Publishes to `/cmd_vel` (robot movement commands)
- Publishes to `/status` (robot status updates)

### Instructions
1. Implement the multi-topic node with appropriate message types
2. Create a priority system: safety overrides ai_commands, which overrides joystick
3. Add state management to track robot status

### Expected Outcome
The robot should respond appropriately to different input sources with proper priority management.

## Exercise 6: Custom Message Type

### Objective
Create and use a custom message type in Python.

### Instructions
1. Create a custom message file `RobotHealth.msg` with fields:
   - `float32 battery_level`
   - `bool is_operational`
   - `string status_message`
   - `int32 error_count`
2. Build the message package
3. Create a publisher that sends robot health updates
4. Create a subscriber that processes health messages and logs issues

### Expected Outcome
You should be able to send and receive custom message types between nodes.

## Exercise 7: Error Handling and Recovery

### Objective
Implement robust error handling in a ROS 2 node.

### Instructions
1. Create a node that performs a critical function (e.g., motor control)
2. Add comprehensive error handling for:
   - Sensor failures
   - Communication timeouts
   - Invalid inputs
   - Hardware errors
3. Implement recovery strategies for each error type
4. Add logging for debugging

### Requirements
- Node should not crash on errors
- Should attempt to recover automatically when possible
- Should provide clear error messages
- Should have a safe state when errors occur

### Expected Outcome
The node should handle errors gracefully and attempt recovery.

## Exercise 8: AI Algorithm Integration

### Objective
Integrate a simple AI algorithm (like a basic neural network or decision tree) with ROS 2.

### Scenario
Create a node that:
1. Receives sensor data (e.g., multiple distance sensors)
2. Applies a simple AI algorithm to determine robot action
3. Publishes the resulting commands

### Example AI Logic
```python
def simple_decision_tree(sensor_data):
    # If front sensor < 1m, turn right
    if sensor_data[0] < 1.0:
        return "turn_right"
    # If left sensor < 2m, go straight
    elif sensor_data[3] < 2.0:
        return "go_straight"
    # Otherwise, turn left
    else:
        return "turn_left"
```

### Expected Outcome
The robot should behave intelligently based on the AI algorithm's decisions.

## Exercise 9: Testing and Debugging

### Objective
Use ROS 2 tools to test and debug your nodes.

### Instructions
1. Create a simple node with a known issue
2. Use these tools to identify and fix the issue:
   - `ros2 node list` and `ros2 node info`
   - `ros2 topic list` and `ros2 topic echo`
   - `rqt_graph` to visualize the system
   - `ros2 run` with debugging options
3. Document the debugging process

### Tools to Use
```bash
# Visualize the ROS graph
rqt_graph

# Monitor topic data
ros2 topic echo /topic_name

# Check node information
ros2 node info /node_name

# Monitor service calls
ros2 service list
```

### Expected Outcome
You should be able to identify and fix issues using ROS 2 debugging tools.

## Exercise 10: Performance Optimization

### Objective
Optimize a ROS 2 node for better performance.

### Instructions
1. Create a node that processes data at high frequency
2. Measure its performance (CPU usage, message rate, etc.)
3. Apply optimization techniques:
   - Reduce unnecessary computations
   - Optimize message handling
   - Use appropriate QoS settings
   - Minimize memory allocations
4. Measure performance improvement

### Metrics to Track
- CPU usage
- Memory usage
- Message processing rate
- Latency between messages

### Expected Outcome
The optimized node should show measurable performance improvements.

## Challenge Exercise: Complete Robot Controller

### Objective
Combine everything learned to create a complete robot controller.

### Requirements
- Subscribe to multiple sensor topics
- Publish to multiple command topics
- Implement AI decision logic
- Use parameters for configuration
- Include error handling and recovery
- Support remote control and autonomous modes
- Provide status updates

### Features to Include
- Obstacle avoidance
- Path following
- Battery monitoring
- Emergency stop
- Mode switching (manual/autonomous)

### Expected Outcome
A fully functional robot controller that demonstrates mastery of rclpy concepts.

## Summary

These exercises progress from basic concepts to advanced applications, providing hands-on experience with:
- Basic publisher/subscriber patterns
- Service and client implementations
- AI logic integration
- Parameter management
- Custom message types
- Error handling
- Performance optimization

Completing these exercises will give you practical experience with rclpy and prepare you for more complex robotics applications.