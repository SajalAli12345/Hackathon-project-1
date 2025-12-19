---
title: "Diagrams and Visual Aids - Chapter 1"
---

# Diagrams and Visual Aids: Chapter 1

## Overview

This page contains diagrams and visual aids to help illustrate the concepts of ROS 2 nodes, topics, and services. These visual representations will help you understand the data flow and communication patterns in ROS 2 systems.

## Basic Node Architecture

```mermaid
graph TD
    A[Node A] -->|Publishes| B[Topic: /sensor_data]
    C[Node B] -->|Subscribes| B
    D[Node C] -->|Subscribes| B
    B -->|Sends data| C
    B -->|Sends data| D
```

This diagram shows a simple publisher-subscriber pattern where Node A publishes data to a topic, and Nodes B and C subscribe to that topic to receive the data.

## Service Architecture

```mermaid
graph TD
    A[Service Client Node] -->|Requests| B[Service Server Node]
    B -->|Responds| A
```

This diagram illustrates the synchronous request-response pattern used by services, where a client node sends a request to a server node and waits for a response.

## Complete ROS 2 System

```mermaid
graph TB
    subgraph "Robot System"
        A[Sensor Driver Node] -->|/raw_sensor_data| B[Sensor Processing Node]
        C[Navigation Node] -->|/cmd_vel| D[Motor Controller Node]
        E[Localization Node] -->|/pose| F[Path Planner Node]
        G[UI Node] -->|/command| H[Action Server Node]
        I[Monitoring Node] -.->|/health_status| J[System Manager Node]
    end
```

This diagram shows a more complex ROS 2 system with multiple nodes communicating via topics and services, representing a typical robotic system.

## Communication Patterns Comparison

### Topic-based Communication (Asynchronous)
- Multiple publishers can send to the same topic
- Multiple subscribers can receive from the same topic
- No direct connection between publisher and subscriber
- Data may be lost if subscribers are not ready

### Service-based Communication (Synchronous)
- One server responds to multiple clients
- Direct request-response relationship
- Client waits for server response
- Request-response is guaranteed

## Quality of Service (QoS) Settings

```mermaid
graph LR
    A[Publisher] -->|Reliability: Reliable| B[Topic]
    B -->|Durability: Volatile| C[Subscriber 1]
    B -->|History: Keep Last 10| D[Subscriber 2]
```

This diagram illustrates how QoS settings affect the communication between publishers and subscribers, including reliability, durability, and history policies.

## Node Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Unconfigured
    Unconfigured --> Inactive
    Inactive --> Active
    Active --> Inactive
    Inactive --> Finalized
    Finalized --> [*]
```

This state diagram shows the lifecycle of a ROS 2 node, from creation to destruction, including the different states a node can be in during its lifetime.

## Message Flow in a Simple Robot System

```mermaid
sequenceDiagram
    participant S as Sensor Node
    participant C as Controller Node
    participant M as Motor Node

    S->>C: Publish sensor data (/sensor_data)
    C->>M: Publish motor commands (/cmd_vel)
    M->>C: Publish motor status (/motor_status)
```

This sequence diagram shows the flow of messages between nodes in a simple robot system, demonstrating how information flows through the system.

## Troubleshooting Visualization

When debugging ROS 2 systems, these diagrams can help identify common issues:

- **Node not connected**: Check if the node is properly initialized and participating in the ROS graph
- **Topic not receiving data**: Verify publisher and subscriber are using the same topic name and QoS settings
- **Service not responding**: Confirm service server is running and client is calling the correct service name 