---
title: "rclpy Basics - Python Client Library for ROS 2"
---

# rclpy Basics: Python Client Library for ROS 2

## Introduction

rclpy is the Python client library for ROS 2. It provides the Python API for creating nodes, publishers, subscribers, services, clients, and other ROS 2 components. With rclpy, you can write ROS 2 nodes in Python, which is particularly useful for AI applications since Python is the dominant language in AI and machine learning.

## Installing rclpy

rclpy is typically installed as part of a ROS 2 distribution. If you have ROS 2 Jazzy Jalisco installed, rclpy should already be available. You can verify the installation by running:

```bash
python3 -c "import rclpy; print(rclpy.__version__)"
```

## Basic Node Structure

A basic rclpy node follows this structure:

```python
import rclpy
from rclpy.node import Node

class MinimalPublisher(Node):
    def __init__(self):
        super().__init__('minimal_publisher')
        self.publisher = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)

    def timer_callback(self):
        msg = String()
        msg.data = 'Hello World'
        self.publisher.publish(msg)
        self.get_logger().info('Publishing: "%s"' % msg.data)

def main(args=None):
    rclpy.init(args=args)
    minimal_publisher = MinimalPublisher()
    rclpy.spin(minimal_publisher)
    minimal_publisher.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Key Components

### Node Class
- The base class for all ROS 2 nodes in Python
- Provides access to ROS 2 functionality like creating publishers, subscribers, etc.
- Manages the node lifecycle

### Initialization
- `rclpy.init()` initializes the ROS 2 client library
- Should be called before creating any nodes
- Handles command-line arguments

### Spinning
- `rclpy.spin()` keeps the node running and processes callbacks
- Blocks until the node is shut down
- Alternative: `rclpy.spin_once()` for single iteration

## Creating Publishers

Publishers send messages to topics:

```python
from std_msgs.msg import String

class PublisherNode(Node):
    def __init__(self):
        super().__init__('publisher_node')
        self.publisher = self.create_publisher(String, 'topic_name', 10)

    def publish_message(self, message):
        msg = String()
        msg.data = message
        self.publisher.publish(msg)
```

### Publisher Parameters
- Topic name: The name of the topic to publish to
- Queue size: Maximum number of messages to queue if subscribers are slow
- QoS settings: Quality of Service policies for delivery guarantees

## Creating Subscribers

Subscribers receive messages from topics:

```python
from std_msgs.msg import String

class SubscriberNode(Node):
    def __init__(self):
        super().__init__('subscriber_node')
        self.subscription = self.create_subscription(
            String,
            'topic_name',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info('I heard: "%s"' % msg.data)
```

### Subscription Parameters
- Message type: The type of message to subscribe to
- Topic name: The name of the topic to subscribe to
- Callback function: Function to call when a message is received
- Queue size: Maximum number of messages to queue

## Creating Services

Services provide synchronous request-response communication:

```python
from example_interfaces.srv import AddTwoInts

class ServiceNode(Node):
    def __init__(self):
        super().__init__('service_node')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info('Incoming request\na: %d b: %d' % (request.a, request.b))
        return response
```

### Service Parameters
- Service type: The type definition for the service
- Service name: The name of the service
- Callback function: Function to process requests and return responses

## Creating Clients

Clients call services:

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class ClientNode(Node):
    def __init__(self):
        super().__init__('client_node')
        self.cli = self.create_client(AddTwoInts, 'add_two_ints')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('service not available, waiting again...')
        self.req = AddTwoInts.Request()

    def send_request(self, a, b):
        self.req.a = a
        self.req.b = b
        self.future = self.cli.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)
        return self.future.result()
```

## Message Types

### Standard Message Types
- `std_msgs`: Basic data types (String, Int32, Float64, etc.)
- `geometry_msgs`: Geometric primitives (Point, Pose, Twist, etc.)
- `sensor_msgs`: Sensor data (Image, LaserScan, JointState, etc.)
- `nav_msgs`: Navigation messages (Odometry, Path, OccupancyGrid, etc.)

### Creating Custom Messages
- Define message structure in `.msg` files
- Use `rosidl_generate_interfaces()` in CMakeLists.txt
- Import generated Python classes

## Working with Parameters

Nodes can have configurable parameters:

```python
class ParameterNode(Node):
    def __init__(self):
        super().__init__('parameter_node')
        self.declare_parameter('my_parameter', 'default_value')

    def get_parameter_value(self):
        my_param = self.get_parameter('my_parameter').value
        return my_param
```

## Lifecycle Management

### Node Initialization
- Set up publishers, subscribers, services, clients
- Declare parameters
- Initialize internal state

### Cleanup
- Destroy publishers/subscribers before shutting down
- Use `destroy_node()` to properly clean up resources
- Handle exceptions gracefully

## Error Handling and Logging

### Logging
```python
self.get_logger().info('Informational message')
self.get_logger().warn('Warning message')
self.get_logger().error('Error message')
self.get_logger().fatal('Fatal error message')
```

### Exception Handling
```python
try:
    # ROS 2 operations
    pass
except KeyboardInterrupt:
    # Handle Ctrl+C gracefully
    pass
except Exception as e:
    self.get_logger().error('An error occurred: %s' % str(e))
```

## Best Practices

### Node Design
- Keep nodes focused on a single responsibility
- Use meaningful node names
- Implement proper error handling
- Follow ROS 2 naming conventions

### Performance Considerations
- Minimize message copying
- Use appropriate QoS settings
- Consider message size and frequency
- Implement efficient algorithms

### Debugging Tips
- Use `rqt_graph` to visualize the ROS graph
- Use `ros2 topic echo` to monitor topics
- Use `ros2 node info` to inspect nodes
- Use logging extensively during development

## Summary

rclpy provides a Python interface to ROS 2 functionality, making it easy to create nodes that interact with the ROS 2 ecosystem. With rclpy, you can implement publishers, subscribers, services, and clients in Python, which is particularly valuable for AI applications that often use Python. Understanding these basics is crucial for connecting AI logic to robot actions.