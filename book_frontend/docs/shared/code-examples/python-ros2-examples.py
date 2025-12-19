#!/usr/bin/env python3
"""
Code examples for ROS 2 Python integration
Used in Module 1 - The Robotic Nervous System (ROS 2)
"""

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Float32
from geometry_msgs.msg import Twist
from example_interfaces.srv import AddTwoInts


class SimplePublisher(Node):
    """
    Example of a simple publisher node
    """
    def __init__(self):
        super().__init__('simple_publisher')
        self.publisher = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = 'Hello ROS 2: %d' % self.i
        self.publisher.publish(msg)
        self.get_logger().info('Publishing: "%s"' % msg.data)
        self.i += 1


class SimpleSubscriber(Node):
    """
    Example of a simple subscriber node
    """
    def __init__(self):
        super().__init__('simple_subscriber')
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info('I heard: "%s"' % msg.data)


class ServiceServer(Node):
    """
    Example of a service server
    """
    def __init__(self):
        super().__init__('add_two_ints_server')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info('Incoming request\na: %d b: %d' % (request.a, request.b))
        return response


class ServiceClient(Node):
    """
    Example of a service client
    """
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


class AIDecisionNode(Node):
    """
    Example of AI logic integration with robot actions
    """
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
    """
    Main function demonstrating different node types
    """
    rclpy.init(args=args)

    # Example 1: Simple publisher
    publisher_node = SimplePublisher()

    # Example 2: Simple subscriber
    subscriber_node = SimpleSubscriber()

    # Example 3: Service server
    service_server = ServiceServer()

    # Example 4: AI decision node
    ai_node = AIDecisionNode()

    # Run all nodes
    try:
        rclpy.spin(publisher_node)
    except KeyboardInterrupt:
        pass
    finally:
        publisher_node.destroy_node()
        subscriber_node.destroy_node()
        service_server.destroy_node()
        ai_node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()