---
title: "Practical Examples - Python with rclpy"
---

# Practical Examples: Python with rclpy

## Overview

This page provides practical examples of using rclpy to create various types of ROS 2 nodes. These examples demonstrate how to connect AI logic to robot actions using Python agents.

## Example 1: Simple Publisher and Subscriber

### Publisher Node

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class Talker(Node):
    def __init__(self):
        super().__init__('talker')
        self.publisher = self.create_publisher(String, 'chatter', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = 'Hello World: %d' % self.i
        self.publisher.publish(msg)
        self.get_logger().info('Publishing: "%s"' % msg.data)
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    talker = Talker()
    rclpy.spin(talker)
    talker.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Subscriber Node

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class Listener(Node):
    def __init__(self):
        super().__init__('listener')
        self.subscription = self.create_subscription(
            String,
            'chatter',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info('I heard: "%s"' % msg.data)

def main(args=None):
    rclpy.init(args=args)
    listener = Listener()
    rclpy.spin(listener)
    listener.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 2: Service Server and Client

### Service Server

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from example_interfaces.srv import AddTwoInts

class AddTwoIntsServer(Node):
    def __init__(self):
        super().__init__('add_two_ints_server')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info('Incoming request\na: %d b: %d' % (request.a, request.b))
        return response

def main(args=None):
    rclpy.init(args=args)
    add_two_ints_server = AddTwoIntsServer()
    rclpy.spin(add_two_ints_server)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Service Client

```python
#!/usr/bin/env python3

import sys
import rclpy
from rclpy.node import Node
from example_interfaces.srv import AddTwoInts

class AddTwoIntsClient(Node):
    def __init__(self):
        super().__init__('add_two_ints_client')
        self.cli = self.create_client(AddTwoInts, 'add_two_ints')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('service not available, waiting again...')
        self.req = AddTwoInts.Request()

    def send_request(self, a, b):
        self.req.a = a
        self.req.b = b
        self.future = self.cli.call_async(self.req)
        return self.future

def main():
    rclpy.init()

    client = AddTwoIntsClient()
    future = client.send_request(int(sys.argv[1]), int(sys.argv[2]))

    while rclpy.ok():
        rclpy.spin_once(client)
        if future.done():
            try:
                response = future.result()
            except Exception as e:
                client.get_logger().info('Service call failed %r' % (e,))
            else:
                client.get_logger().info('Result of add_two_ints: %d' % (response.sum,))
            break

    client.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 3: AI Logic Integration

This example shows how to integrate AI logic (in this case, a simple decision-making algorithm) with robot actions:

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Float32
from geometry_msgs.msg import Twist

class AIDecisionNode(Node):
    def __init__(self):
        super().__init__('ai_decision_node')

        # Subscriber for sensor data
        self.sensor_subscriber = self.create_subscription(
            Float32,
            'sensor_distance',
            self.sensor_callback,
            10)

        # Publisher for robot commands
        self.cmd_publisher = self.create_publisher(Twist, 'cmd_vel', 10)

        # Timer for decision making
        self.timer = self.create_timer(0.1, self.decision_callback)

        # Internal state
        self.distance = 10.0  # default distance
        self.avoiding = False

    def sensor_callback(self, msg):
        self.distance = msg.data
        self.get_logger().info(f'Detected distance: {self.distance}')

    def decision_callback(self):
        cmd_msg = Twist()

        # Simple AI logic: avoid obstacles
        if self.distance < 1.0:  # obstacle too close
            if not self.avoiding:
                self.get_logger().info('Obstacle detected, avoiding...')
                self.avoiding = True

            # Turn to avoid obstacle
            cmd_msg.linear.x = 0.0
            cmd_msg.angular.z = 0.5
        else:
            # Move forward
            cmd_msg.linear.x = 0.2
            cmd_msg.angular.z = 0.0
            if self.avoiding:
                self.get_logger().info('Path clear, continuing...')
                self.avoiding = False

        self.cmd_publisher.publish(cmd_msg)

def main(args=None):
    rclpy.init(args=args)
    ai_decision_node = AIDecisionNode()
    rclpy.spin(ai_decision_node)
    ai_decision_node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 4: Parameter-Based Configuration

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class ParameterNode(Node):
    def __init__(self):
        super().__init__('parameter_node')

        # Declare parameters with default values
        self.declare_parameter('greeting', 'Hello')
        self.declare_parameter('name', 'World')
        self.declare_parameter('publish_rate', 1.0)

        # Create publisher
        self.publisher = self.create_publisher(String, 'greeting', 10)

        # Get parameter values
        greeting = self.get_parameter('greeting').value
        name = self.get_parameter('name').value
        rate = self.get_parameter('publish_rate').value

        # Create timer with rate from parameter
        self.timer = self.create_timer(1.0/rate, self.timer_callback)
        self.msg = f"{greeting}, {name}!"

        self.get_logger().info(f'Starting with greeting: "{self.msg}"')

    def timer_callback(self):
        msg = String()
        msg.data = self.msg
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')

def main(args=None):
    rclpy.init(args=args)
    param_node = ParameterNode()
    rclpy.spin(param_node)
    param_node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 5: Using Custom Message Types

First, create a custom message file (e.g., `RobotStatus.msg`):
```
string status
float32 battery_level
bool is_charging
int32 error_code
```

Then use it in a Python node:

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from my_robot_msgs.msg import RobotStatus  # Assuming custom message package

class RobotStatusPublisher(Node):
    def __init__(self):
        super().__init__('robot_status_publisher')
        self.publisher = self.create_publisher(RobotStatus, 'robot_status', 10)
        self.timer = self.create_timer(1.0, self.publish_status)

        # Simulated robot state
        self.battery_level = 100.0
        self.error_code = 0

    def publish_status(self):
        msg = RobotStatus()
        msg.status = "operational"
        msg.battery_level = self.battery_level
        msg.is_charging = False
        msg.error_code = self.error_code

        # Simulate battery drain
        self.battery_level = max(0.0, self.battery_level - 0.1)

        self.publisher.publish(msg)
        self.get_logger().info(f'Published status: {msg.status}, battery: {msg.battery_level}%')

def main(args=None):
    rclpy.init(args=args)
    status_publisher = RobotStatusPublisher()
    rclpy.spin(status_publisher)
    status_publisher.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 6: Multiple Publishers and Subscribers

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Int32, Float32

class MultiIO(Node):
    def __init__(self):
        super().__init__('multi_io_node')

        # Publishers
        self.status_pub = self.create_publisher(String, 'status', 10)
        self.count_pub = self.create_publisher(Int32, 'count', 10)
        self.avg_pub = self.create_publisher(Float32, 'average', 10)

        # Subscribers
        self.data_sub = self.create_subscription(
            Int32, 'input_data', self.data_callback, 10)

        # Internal state
        self.values = []
        self.count = 0

        # Timer for periodic publishing
        self.timer = self.create_timer(2.0, self.periodic_publish)

    def data_callback(self, msg):
        self.values.append(msg.data)
        self.count += 1
        self.get_logger().info(f'Received value: {msg.data}, total: {self.count}')

    def periodic_publish(self):
        if self.values:
            avg = sum(self.values) / len(self.values)

            # Publish status
            status_msg = String()
            status_msg.data = f'Processed {self.count} values'
            self.status_pub.publish(status_msg)

            # Publish count
            count_msg = Int32()
            count_msg.data = self.count
            self.count_pub.publish(count_msg)

            # Publish average
            avg_msg = Float32()
            avg_msg.data = avg
            self.avg_pub.publish(avg_msg)

            self.get_logger().info(f'Published - Count: {self.count}, Average: {avg}')

def main(args=None):
    rclpy.init(args=args)
    multi_io = MultiIO()
    rclpy.spin(multi_io)
    multi_io.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Running the Examples

To run these examples:

1. Save the code in Python files (e.g., `talker.py`, `listener.py`)
2. Make sure your ROS 2 environment is sourced
3. Run each node in separate terminals:

```bash
# Terminal 1: Run the publisher
python3 talker.py

# Terminal 2: Run the subscriber
python3 listener.py
```

## Troubleshooting Common Issues

### Import Errors
- Make sure ROS 2 environment is sourced
- Verify rclpy is installed: `pip3 list | grep rclpy`

### Topic Connection Issues
- Check topic names match between publisher and subscriber
- Verify nodes are in the same ROS domain

### Permission Issues
- Make sure Python files are executable: `chmod +x filename.py`

## Summary

These examples demonstrate various ways to use rclpy for connecting AI logic to robot actions. From simple publishers and subscribers to complex AI decision-making nodes, Python provides a powerful platform for robotics development. The examples show how to handle parameters, custom messages, and multiple I/O operations effectively.