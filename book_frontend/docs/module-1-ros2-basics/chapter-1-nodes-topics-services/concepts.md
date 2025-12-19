---
title: "Core Concepts - Nodes, Topics, Services"
---

# Core Concepts: Nodes, Topics, Services

## Introduction

ROS 2 (Robot Operating System 2) is not an operating system but rather a middleware framework that provides a collection of libraries and tools to help software developers create robot applications. At its core, ROS 2 facilitates communication between different parts of a robotic system through three primary communication patterns: nodes, topics, and services.

Understanding these concepts is crucial as they form the foundation for all other ROS 2 functionality.

## ROS 2 Nodes

### Definition
A **node** is a process that performs computation in a ROS 2 system. Nodes are the fundamental building blocks of a ROS 2 application. Each node typically performs a specific task or set of tasks within the larger robotic system.

### Characteristics
- Nodes are the basic execution units in ROS 2
- Each node runs in its own process
- Nodes can be written in different programming languages (C++, Python, etc.)
- Nodes must be part of a ROS 2 graph to communicate with other nodes

### Example Use Cases
- Sensor driver nodes that interface with hardware
- Control algorithm nodes that process sensor data
- Planning nodes that determine robot actions
- Visualization nodes that display robot state

### Node Communication
Nodes communicate with each other through topics, services, and actions. A single node can publish to multiple topics, subscribe to multiple topics, provide multiple services, and call multiple services.

## ROS 2 Topics

### Definition
A **topic** is a named bus over which nodes exchange messages in a publish/subscribe pattern. Topics enable asynchronous communication between nodes, where publishers send data without knowing which subscribers will receive it, and subscribers receive data without knowing which publishers sent it.

### Characteristics
- Topics use a publish/subscribe communication model
- Communication is asynchronous
- Multiple publishers and subscribers can exist for the same topic
- Topics support message queuing and various Quality of Service (QoS) policies
- Data flows from publishers to subscribers

### Message Types
- Messages sent over topics are strongly typed
- Message definitions are stored in `.msg` files
- Common message types include sensor data, robot state, and command messages

### Quality of Service (QoS)
- QoS settings determine delivery guarantees
- Options include reliability (reliable vs. best-effort)
- Options include durability (volatile vs. transient-local)
- Options include history (keep-all vs. keep-last)

## ROS 2 Services

### Definition
A **service** is a synchronous request/reply communication pattern between nodes. Services enable direct, synchronous communication where a client sends a request and waits for a response from a server.

### Characteristics
- Services use a request/reply communication model
- Communication is synchronous
- Each service has one server and can have multiple clients
- Services are appropriate for operations that require immediate responses
- Services block the client until the server responds

### Service Types
- Service definitions are stored in `.srv` files
- Each service definition includes both request and response message types
- Services are typically used for operations that have a clear start and end

### When to Use Services vs. Topics
- Use services for operations that require a response (e.g., requesting robot status, executing a specific action)
- Use topics for continuous data streams (e.g., sensor data, robot state, commands)

## The Middleware Role

### Abstraction Layer
ROS 2 serves as a middleware layer that abstracts the complexities of:
- Network communication
- Process management
- Message serialization
- System discovery

### Distributed Computing
- Enables communication across different machines
- Handles network reliability and performance considerations
- Provides a unified interface regardless of underlying hardware

### Hardware Abstraction
- Provides consistent interfaces to different hardware components
- Allows the same algorithms to work with different robots
- Enables simulation and real-robot code compatibility

## Data Flow in ROS 2 Systems

### Publisher-Subscriber Pattern
1. Publisher nodes create and send messages to topics
2. The ROS 2 graph routes messages to all subscribers of that topic
3. Subscriber nodes receive and process the messages
4. Multiple nodes can publish to the same topic
5. Multiple nodes can subscribe to the same topic

### Service Call Pattern
1. Client nodes send service requests
2. The ROS 2 graph routes the request to the appropriate service server
3. The server processes the request and sends a response
4. The client receives the response and continues execution

## Practical Considerations

### Node Design
- Design nodes to perform a single, well-defined function
- Keep nodes focused and modular
- Consider the computational and memory requirements of each node

### Topic Design
- Use descriptive names for topics
- Consider the frequency of message publishing
- Select appropriate QoS settings based on requirements
- Plan for message size and network bandwidth

### Service Design
- Use services for operations that require responses
- Consider the latency implications of synchronous communication
- Design services to be stateless when possible

## Summary

Nodes, topics, and services form the core communication infrastructure of ROS 2 systems. Understanding these concepts is essential for building effective robotic applications. Nodes provide the execution environment, topics enable asynchronous data flow, and services provide synchronous request/response communication. Together, these elements enable complex robotic systems to be built from modular, reusable components.