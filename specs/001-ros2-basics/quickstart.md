# Quickstart Guide: Module 1 – The Robotic Nervous System (ROS 2)

**Created**: 2025-12-16
**Feature**: Module 1 – The Robotic Nervous System (ROS 2)

## Overview

This quickstart guide provides the essential steps to get started with Module 1 of the Physical AI & Humanoid Robotics book. It covers setting up the learning environment, understanding basic ROS 2 concepts, and completing your first exercise.

## Prerequisites

Before starting this module, you should have:

- Basic understanding of Python programming
- Familiarity with command-line interfaces
- A computer capable of running ROS 2 (Linux, Windows, or macOS)
- Administrative access to install software (if running locally)

## Environment Setup

### Option 1: Local Installation (Recommended for hands-on learning)

1. **Install ROS 2 Jazzy Jalisco**
   - Follow the official installation guide: https://docs.ros.org/en/jazzy/Installation.html
   - Choose your operating system and follow the instructions
   - Verify installation: `ros2 --version`

2. **Install Python 3.8 or higher**
   - Check version: `python3 --version`
   - Install if needed from python.org or using your system's package manager

3. **Set up a workspace**
   ```bash
   mkdir -p ~/ros2_workspace/src
   cd ~/ros2_workspace
   colcon build
   source install/setup.bash
   ```

### Option 2: Docker Environment (Alternative)

1. **Install Docker** from https://docs.docker.com/get-docker/
2. **Pull the ROS 2 Jazzy image**:
   ```bash
   docker pull ros:jazzy
   ```
3. **Run the container**:
   ```bash
   docker run -it --rm ros:jazzy
   ```

## Chapter 1: ROS 2 Basics - Quick Exercise

### Understanding Nodes, Topics, and Services

1. **Open a terminal and source ROS 2**:
   ```bash
   source /opt/ros/jazzy/setup.bash  # Or your workspace setup
   ```

2. **Launch a simple publisher/subscriber demo**:
   ```bash
   # Terminal 1: Start the publisher
   ros2 run demo_nodes_cpp talker

   # Terminal 2: Start the subscriber
   ros2 run demo_nodes_cpp listener
   ```

3. **Observe the communication**:
   - Notice how messages flow from talker (publisher) to listener (subscriber)
   - This demonstrates the topic-based communication in ROS 2

4. **Explore available topics**:
   ```bash
   ros2 topic list
   ros2 topic info /chatter
   ```

## Chapter 2: Python Integration - Quick Exercise

### Using rclpy to Create a Simple Node

1. **Create a Python file** `simple_publisher.py`:
   ```python
   import rclpy
   from rclpy.node import Node
   from std_msgs.msg import String

   class SimplePublisher(Node):
       def __init__(self):
           super().__init__('simple_publisher')
           self.publisher = self.create_publisher(String, 'topic', 10)
           timer_period = 0.5  # seconds
           self.timer = self.create_timer(timer_period, self.timer_callback)

       def timer_callback(self):
           msg = String()
           msg.data = 'Hello ROS 2 World!'
           self.publisher.publish(msg)
           self.get_logger().info(f'Publishing: "{msg.data}"')

   def main(args=None):
       rclpy.init(args=args)
       simple_publisher = SimplePublisher()
       rclpy.spin(simple_publisher)
       simple_publisher.destroy_node()
       rclpy.shutdown()

   if __name__ == '__main__':
       main()
   ```

2. **Run the Python node**:
   ```bash
   python3 simple_publisher.py
   ```

3. **In another terminal, listen to the topic**:
   ```bash
   ros2 topic echo /topic
   ```

## Chapter 3: URDF Modeling - Quick Exercise

### Creating a Simple Robot Model

1. **Create a URDF file** `simple_robot.urdf`:
   ```xml
   <?xml version="1.0"?>
   <robot name="simple_robot">
     <link name="base_link">
       <visual>
         <geometry>
           <box size="0.5 0.5 0.5"/>
         </geometry>
       </visual>
     </link>
   </robot>
   ```

2. **Validate the URDF**:
   ```bash
   check_urdf simple_robot.urdf
   ```

3. **Visualize the robot** (if Gazebo is installed):
   ```bash
   gazebo --verbose simple_robot.urdf
   ```

## Troubleshooting Quick Tips

### Common Issues and Solutions

1. **ROS 2 commands not found**:
   - Ensure ROS 2 is sourced: `source /opt/ros/jazzy/setup.bash`
   - Add to your `.bashrc` or `.zshrc`: `echo "source /opt/ros/jazzy/setup.bash" >> ~/.bashrc`

2. **Python rclpy not found**:
   - Ensure you're using Python 3: `python3` instead of `python`
   - Check if rclpy is installed: `pip3 list | grep rclpy`

3. **Workspace not building**:
   - Ensure proper workspace structure: `src` directory in workspace root
   - Check for syntax errors in package.xml or CMakeLists.txt

## Next Steps

After completing these quick exercises, you should have:

- A working ROS 2 environment
- Understanding of basic ROS 2 concepts (nodes, topics, services)
- Experience creating Python nodes with rclpy
- Basic knowledge of URDF robot modeling

Continue with the full chapters to deepen your understanding of each concept and complete the hands-on exercises.