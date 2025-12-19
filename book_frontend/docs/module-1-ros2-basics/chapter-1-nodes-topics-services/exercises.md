---
title: "Exercises - Chapter 1"
---

# Exercises: Chapter 1 - ROS 2 Basics

## Overview

This page contains hands-on exercises to reinforce your understanding of ROS 2 core concepts: nodes, topics, and services. Complete these exercises to practice what you've learned in this chapter.

## Exercise 1: Node Identification

### Objective
Identify nodes in a given ROS 2 system diagram.

### Instructions
Study the following ROS 2 system diagram and answer the questions below:

```
[Camera Driver Node] --> /image_raw --> [Image Processing Node]
[IMU Driver Node] --> /imu_data --> [Sensor Fusion Node]
[Path Planner Node] --> /cmd_vel --> [Motor Controller Node]
[System Monitor Node] -- /get_status --> [Status Service]
```

### Questions
1. How many nodes are in this system?
2. Which nodes are publishers? What topics do they publish to?
3. Which nodes are subscribers? What topics do they subscribe to?
4. Which nodes participate in service communication?

### Expected Outcome
You should be able to identify the different roles of nodes in a ROS 2 system and understand their communication patterns.

## Exercise 2: Topic Communication

### Objective
Create a simple publisher and subscriber using command-line tools.

### Prerequisites
- ROS 2 environment properly set up
- Terminal access

### Instructions
1. Open two terminal windows
2. In the first terminal, run: `ros2 topic pub /my_topic std_msgs/String "data: 'Hello, ROS 2!'"`
3. In the second terminal, run: `ros2 topic echo /my_topic`
4. Observe the data flow between the publisher and subscriber

### Questions
1. What happens when you run the publisher command multiple times?
2. What happens when you stop the publisher? Does the subscriber terminate?
3. How often is the message published by default?

### Expected Outcome
You should understand the basic publisher-subscriber pattern and see how data flows from publisher to subscriber.

## Exercise 3: Service Communication

### Objective
Explore service communication using command-line tools.

### Prerequisites
- ROS 2 environment properly set up
- Terminal access

### Instructions
1. In one terminal, start a simple service server: `ros2 run demo_nodes_cpp add_two_ints_server`
2. In another terminal, call the service: `ros2 service call /add_two_ints example_interfaces/srv/AddTwoInts "{a: 1, b: 2}"`
3. Observe the request-response pattern

### Questions
1. What is the service type used in this example?
2. How is the response different from topic-based communication?
3. What happens if you try to call the service before starting the server?

### Expected Outcome
You should understand the synchronous request-response pattern of services and how it differs from topics.

## Exercise 4: System Inspection

### Objective
Use ROS 2 command-line tools to inspect a running system.

### Prerequisites
- ROS 2 environment properly set up
- Terminal access

### Instructions
1. Run a simple ROS 2 demo: `ros2 run demo_nodes_cpp talker`
2. In another terminal, run: `ros2 node list`
3. Run: `ros2 topic list`
4. Run: `ros2 topic info /chatter`
5. Run: `ros2 node info /talker`

### Questions
1. What nodes are currently running?
2. What topics are available?
3. What is the type of the `/chatter` topic?
4. What interfaces does the `/talker` node provide?

### Expected Outcome
You should be able to inspect a running ROS 2 system and understand its structure.

## Exercise 5: Conceptual Analysis

### Objective
Analyze when to use topics vs. services in different scenarios.

### Scenarios
For each scenario below, determine whether topics or services would be more appropriate and explain why:

1. A sensor node that continuously publishes temperature readings
2. A node that requests the current robot pose
3. A node that sends velocity commands to a robot's motors
4. A node that requests the robot to execute a specific navigation goal
5. A node that broadcasts system status updates

### Expected Outcome
You should understand the differences between topics and services and know when to use each communication pattern.

## Exercise 6: Data Flow Analysis

### Objective
Trace data flow in a simple ROS 2 system.

### System Description
Consider a simple robot system with these nodes:
- `sensor_driver`: Publishes sensor data to `/sensor_data`
- `controller`: Subscribes to `/sensor_data`, publishes to `/cmd_vel`
- `motor_driver`: Subscribes to `/cmd_vel`

### Questions
1. Draw the data flow diagram for this system
2. If the `sensor_driver` stops publishing, what happens to the other nodes?
3. If the `motor_driver` stops working, how does it affect the system?
4. What would happen if you added another subscriber to `/cmd_vel`?

### Expected Outcome
You should understand how data flows through a ROS 2 system and the impact of node failures.

## Troubleshooting Challenge

### Objective
Diagnose common ROS 2 communication issues.

### Common Issues
Try to reproduce and resolve these common issues:
1. Nodes not seeing each other (different namespaces or domains)
2. Topic names not matching between publisher and subscriber
3. QoS profile mismatches between publisher and subscriber
4. Service client calling before server is ready

### Instructions
For each issue, describe what symptoms you might observe and how to diagnose and fix the problem.

### Expected Outcome
You should be able to identify and resolve common ROS 2 communication problems.

## Summary

Completing these exercises should give you hands-on experience with:
- Identifying nodes, topics, and services in ROS 2 systems
- Using command-line tools to interact with ROS 2
- Understanding the differences between communication patterns
- Analyzing data flow in ROS 2 systems
- Troubleshooting common communication issues

These skills are fundamental to working with ROS 2 and will be essential as you progress through the rest of the module.