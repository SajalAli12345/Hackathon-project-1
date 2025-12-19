---
title: "Troubleshooting Guide - Module 1"
---

# Troubleshooting Guide: Module 1 - The Robotic Nervous System (ROS 2)

## Overview

This guide provides solutions to common issues encountered when working with ROS 2, Python integration with rclpy, and URDF modeling for humanoid robots. Use this guide when you encounter problems during the implementation of concepts from this module.

## General ROS 2 Troubleshooting

### Installation Issues

#### Problem: ROS 2 not found after installation
**Solution:**
1. Ensure the ROS 2 environment is sourced:
   ```bash
   source /opt/ros/jazzy/setup.bash
   ```
2. Add to your shell profile to make it permanent:
   ```bash
   echo "source /opt/ros/jazzy/setup.bash" >> ~/.bashrc
   ```

#### Problem: Package not found when building
**Solution:**
1. Check if the package is in your workspace:
   ```bash
   colcon list
   ```
2. Ensure proper package.xml and CMakeLists.txt files exist
3. Clean build if needed:
   ```bash
   rm -rf build/ install/ log/
   colcon build
   ```

### Network and Communication Issues

#### Problem: Nodes cannot communicate across machines
**Solution:**
1. Check ROS domain ID:
   ```bash
   echo $ROS_DOMAIN_ID
   ```
2. Ensure both machines have the same domain ID:
   ```bash
   export ROS_DOMAIN_ID=0
   ```
3. Verify network configuration and firewall settings
4. Check if multicast traffic is allowed

#### Problem: Topic not showing up in ros2 topic list
**Solution:**
1. Verify the topic name is correct (case-sensitive)
2. Check if the publisher is running:
   ```bash
   ros2 run demo_nodes_cpp talker
   ```
3. Ensure the node is properly initialized and spinning

## Python and rclpy Troubleshooting

### Installation and Import Issues

#### Problem: Module 'rclpy' has no attribute 'xyz'
**Solution:**
1. Verify your ROS 2 version matches the documentation
2. Check that your Python environment is properly configured
3. Ensure you're using the correct API for your ROS 2 version

#### Problem: Python node fails to start with import errors
**Solution:**
1. Check if ROS 2 environment is sourced before running Python
2. Verify Python path includes ROS 2 libraries:
   ```bash
   python3 -c "import rclpy; print(rclpy.__file__)"
   ```
3. Ensure you're using Python 3.8 or higher

### Runtime Issues

#### Problem: Node crashes with "signal handler" errors
**Solution:**
1. Ensure proper cleanup in node lifecycle
2. Use try/except blocks for robust error handling
3. Implement proper shutdown procedures:
   ```python
   try:
       rclpy.spin(node)
   except KeyboardInterrupt:
       pass
   finally:
       node.destroy_node()
       rclpy.shutdown()
   ```

#### Problem: High CPU usage in Python nodes
**Solution:**
1. Check timer periods are not too short
2. Avoid busy waiting in callbacks
3. Consider using asynchronous callbacks where appropriate

### Message and Data Issues

#### Problem: Type mismatch when publishing/subscribing
**Solution:**
1. Verify message types match between publisher and subscriber
2. Check that the correct message packages are imported:
   ```python
   from std_msgs.msg import String  # Correct
   # Not: import String
   ```
3. Ensure message definitions are synchronized between nodes

## URDF Modeling Troubleshooting

### Validation Issues

#### Problem: URDF validation fails with "check_urdf" command
**Solution:**
1. Check for XML syntax errors
2. Verify all links are connected in a tree structure (no kinematic loops)
3. Ensure all joint parent/child relationships are valid
4. Check for missing or invalid inertial properties

#### Problem: Robot model appears broken in RViz
**Solution:**
1. Verify joint origins and orientations are correct
2. Check that the robot has a proper base link (no parent)
3. Ensure joint limits are reasonable
4. Validate that all mesh files exist and are accessible

### Simulation Issues

#### Problem: Robot falls through the ground in Gazebo
**Solution:**
1. Check that inertial properties are properly defined
2. Verify that collision geometry exists for all links
3. Ensure the robot has sufficient mass
4. Check that the base link is positioned properly relative to the world

#### Problem: Joints behave unexpectedly in simulation
**Solution:**
1. Verify joint types match intended motion (revolute vs. continuous vs. prismatic)
2. Check joint limits are appropriate for the intended range of motion
3. Ensure joint axes are correctly oriented
4. Verify transmission configurations are correct

### Gazebo Classic vs. Ignition Gazebo/Harmonic

#### Problem: Model works in one simulator but not the other
**Solution:**
1. Check for simulator-specific plugins in URDF
2. Verify physics engine compatibility
3. Review Gazebo-specific parameters (friction, damping, etc.)
4. Ensure plugin compatibility between versions

## Common Error Messages and Solutions

### ROS 2 Error: No executable found
**Cause:** Package not built or not sourced properly
**Solution:**
```bash
source install/setup.bash  # From your workspace root
ros2 run package_name executable_name
```

### Error: Parameter not declared
**Cause:** Attempting to access a parameter that hasn't been declared
**Solution:**
```python
# Always declare parameters before using them
self.declare_parameter('param_name', default_value)
```

### Error: Could not find a connection
**Cause:** Nodes in different ROS domains or network issues
**Solution:**
```bash
export ROS_DOMAIN_ID=0  # Ensure same domain ID on all machines
export ROS_LOCALHOST_ONLY=0  # For multi-machine setups
```

### Error: URDF is not a valid robot model
**Cause:** Structural issues in the URDF
**Solution:**
1. Use `check_urdf filename.urdf` to identify specific issues
2. Verify all joints have proper parent and child links
3. Ensure the model forms a single connected tree

## Performance Optimization Tips

### For ROS 2 Nodes
- Use appropriate QoS settings for your use case
- Minimize message size and frequency
- Use efficient data structures in callbacks
- Consider threading for CPU-intensive operations

### For URDF Models
- Use simplified collision geometry when possible
- Optimize mesh resolution for visual elements
- Avoid unnecessary links or joints
- Use appropriate inertial properties

## Debugging Strategies

### ROS 2 Debugging
```bash
# Check the ROS graph
ros2 graph

# Monitor topics
ros2 topic echo /topic_name

# Check node status
ros2 node info /node_name

# List all available services
ros2 service list
```

### Python Node Debugging
```python
# Add logging to your nodes
self.get_logger().info("Debug message")
self.get_logger().debug("Detailed info")
self.get_logger().error("Error message")

# Use rqt tools for visualization
rqt_graph  # Visualize the ROS graph
rqt_plot   # Plot topics over time
```

### URDF Debugging
```bash
# Validate URDF
check_urdf robot.urdf

# Check specific joints
check_urdf robot.urdf | grep -A 5 -B 5 "joint_name"

# Visualize in RViz
ros2 run rviz2 rviz2
```

## Best Practices for Avoiding Issues

### ROS 2 Best Practices
- Always use proper error handling
- Follow ROS 2 naming conventions
- Use appropriate QoS settings
- Clean up resources properly

### Python Best Practices
- Use try/except blocks for error handling
- Follow Python naming conventions
- Use appropriate data types
- Implement proper node lifecycle management

### URDF Best Practices
- Validate URDF before simulation
- Use consistent units (meters, kilograms, seconds)
- Include proper inertial properties
- Test with simple models first

## Getting Help

If you encounter issues not covered in this guide:

1. Check the official ROS 2 documentation
2. Search the ROS answers forum
3. Verify your ROS 2 distribution version
4. Use `ros2 doctor` to diagnose system issues:
   ```bash
   ros2 doctor
   ```

## Summary

This troubleshooting guide covers the most common issues encountered when working with ROS 2, Python integration, and URDF modeling. When facing problems:

1. Identify the specific error message or behavior
2. Check the relevant section of this guide
3. Follow the recommended solutions
4. If issues persist, use the debugging strategies provided
5. Consider the best practices to prevent future issues

Remember that many ROS 2 issues are related to environment setup, so always ensure your ROS environment is properly sourced before troubleshooting specific functionality.