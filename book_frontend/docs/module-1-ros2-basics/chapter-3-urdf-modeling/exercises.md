---
title: "Exercises - Chapter 3"
---

# Exercises: Chapter 3 - Humanoid Modeling with URDF

## Overview

This page contains hands-on exercises to practice creating and working with URDF models for humanoid robots. Complete these exercises to reinforce your understanding of humanoid modeling for simulation and control.

## Exercise 1: Basic Robot Model

### Objective
Create a simple robot model with a base, single arm, and gripper.

### Instructions
1. Create a URDF file for a robot with:
   - A rectangular base (torso)
   - A single arm with 2 joints (shoulder and elbow)
   - A simple gripper at the end of the arm
2. Define appropriate visual, collision, and inertial properties
3. Validate the URDF file
4. Visualize the robot in RViz

### Requirements
- Use proper joint types (revolute for rotating joints)
- Set realistic joint limits
- Include basic materials and colors
- Ensure the model is kinematically consistent

### Expected Outcome
A valid URDF model that can be visualized in RViz with proper kinematic structure.

## Exercise 2: Humanoid Arm Model

### Objective
Create a detailed model of a humanoid arm with realistic joint limits.

### Instructions
1. Model a complete arm with shoulder, elbow, and wrist joints
2. Research and apply anatomically correct joint limits:
   - Shoulder: abduction/adduction, flexion/extension, internal/external rotation
   - Elbow: flexion only
   - Wrist: limited flexion/extension and abduction/adduction
3. Include proper link masses and inertias
4. Add visual elements that represent a realistic arm shape

### Anatomical Considerations
- Shoulder abduction: ~0° to 120°
- Shoulder flexion: ~0° to 180°
- Elbow flexion: ~0° to 150°
- Wrist flexion: ~-80° to 70°

### Expected Outcome
A realistic arm model with appropriate joint limits that reflects human anatomy.

## Exercise 3: Symmetric Limb Modeling

### Objective
Create symmetric models for both left and right limbs using URDF macros.

### Instructions
1. Create a Xacro macro for a leg structure
2. Use the macro to instantiate both left and right legs
3. Position the legs appropriately on a torso model
4. Ensure proper mirroring of joint orientations

### Requirements
- Use Xacro macros to avoid duplication
- Mirror joint axes correctly for left vs. right
- Maintain proper kinematic chains
- Validate that both limbs are identical in structure

### Expected Outcome
A robot with symmetric left and right legs created using macros, demonstrating efficient URDF design.

## Exercise 4: Adding Sensors to Humanoid

### Objective
Integrate various sensors into a humanoid robot model.

### Instructions
1. Start with a basic humanoid model
2. Add the following sensors:
   - RGB camera in the head
   - IMU in the torso
   - Force/torque sensors in the wrists
   - Contact sensors in the feet
3. Configure appropriate Gazebo plugins for each sensor
4. Test the sensor integration in simulation

### Sensor Requirements
- Camera: 640x480 resolution, 60° FOV
- IMU: Accelerometer and gyroscope with noise parameters
- Force/Torque: Measure forces and torques at wrist joints
- Contact: Detect ground contact in feet

### Expected Outcome
A humanoid model with properly integrated sensors that can be used in simulation.

## Exercise 5: Complex Mesh Integration

### Objective
Incorporate complex 3D meshes into a humanoid model.

### Instructions
1. Create or obtain 3D mesh files (STL, DAE, or OBJ format) for humanoid body parts
2. Integrate the meshes into a URDF model:
   - Head with facial features
   - Detailed hands with fingers
   - Realistic torso with clothing details
3. Ensure proper scaling and positioning of meshes
4. Create simplified collision geometry for performance

### Requirements
- Use package:// URLs for mesh files
- Provide both visual (detailed) and collision (simplified) geometry
- Ensure proper coordinate frame alignment
- Maintain reasonable file sizes for performance

### Expected Outcome
A humanoid model using realistic 3D meshes while maintaining good simulation performance. 

## Exercise 6: Joint Transmission Setup

### Objective
Configure proper transmissions for robot control.

### Instructions
1. Create a humanoid model with multiple actuated joints
2. Add transmission elements for each actuated joint
3. Configure for position, velocity, or effort control as appropriate
4. Test the control interface

### Control Types to Include
- Position control for precise joint positioning (head, fingers)
- Velocity control for smooth motion (walking joints)
- Effort control for compliant interaction (arms during manipulation)

### Expected Outcome
A model with properly configured transmissions that can be controlled through ROS interfaces.

## Exercise 7: Gazebo Integration

### Objective
Integrate the humanoid model with Gazebo simulation environment.

### Instructions
1. Add Gazebo-specific tags to your humanoid model:
   - Materials and colors for visual appearance
   - Physics properties (friction, damping)
   - Plugin configurations
2. Set up the robot for physics simulation
3. Test the model in both Gazebo Classic and Ignition Gazebo/Harmonic

### Gazebo-Specific Elements
- `<gazebo>` tags for each link and joint
- Physics parameters (mu1, mu2, kp, kd)
- Plugin configurations for sensors and controllers

### Expected Outcome
A humanoid model that simulates properly in Gazebo environments with realistic physics.

## Exercise 8: Model Validation and Debugging

### Objective
Validate and debug a complex humanoid model.

### Instructions
1. Create a humanoid URDF with intentional errors (at least 3 different types)
2. Use URDF validation tools to identify issues
3. Debug and fix each issue
4. Document the debugging process

### Common Issues to Include
- Kinematic loops (invalid robot structure)
- Missing or incorrect inertial properties
- Joint limit violations
- Invalid XML syntax

### Validation Commands
```bash
# Check URDF syntax
check_urdf robot.urdf

# Parse and inspect
ros2 run urdf_parser joint_state_publisher --ros-args -p robot_description:="`cat robot.urdf`"
```

### Expected Outcome
Ability to identify and fix common URDF issues with systematic debugging approach.

## Exercise 9: Performance Optimization

### Objective
Optimize a humanoid model for better simulation performance.

### Instructions
1. Create a detailed humanoid model with many links and joints
2. Profile the simulation performance
3. Apply optimization techniques:
   - Simplify collision geometry
   - Reduce unnecessary visual details
   - Optimize mesh resolution
   - Adjust physics parameters
4. Measure performance improvement

### Metrics to Track
- Simulation update rate
- CPU usage
- Memory consumption
- Real-time factor (simulation speed vs. real time)

### Expected Outcome
A humanoid model that maintains functionality while achieving better simulation performance.

## Exercise 10: Custom Humanoid Design

### Objective
Design a custom humanoid robot for a specific application.

### Scenario Options
- Industrial manipulation robot
- Service robot for elderly care
- Research platform for bipedal locomotion
- Educational robot for teaching

### Instructions
1. Define the robot's purpose and requirements
2. Design the kinematic structure accordingly
3. Model the robot with appropriate DOF for the task
4. Consider payload requirements and workspace
5. Validate the design meets the specified requirements

### Requirements to Consider
- Degrees of freedom needed for the task
- Payload capacity
- Workspace envelope
- Stability requirements
- Safety considerations

### Expected Outcome
A purpose-built humanoid model optimized for a specific application.

## Exercise 11: Multi-Resolution Modeling

### Objective
Create models at different levels of detail for different simulation needs.

### Instructions
1. Create a high-detail model with full geometry
2. Create a medium-detail model with simplified geometry
3. Create a low-detail model for fast simulation
4. Implement a mechanism to switch between models

### Detail Levels
- High: Full geometric detail, all sensors, complex materials
- Medium: Simplified geometry, essential sensors, basic materials
- Low: Bounding box approximation, minimal sensors

### Expected Outcome
Multiple model variants suitable for different simulation requirements.

## Exercise 12: Humanoid Walking Gait Preparation

### Objective
Model a humanoid robot specifically designed for bipedal locomotion.

### Instructions
1. Model a humanoid with appropriate proportions for walking
2. Include 6 DOF legs (hip: 3 DOF, knee: 1 DOF, ankle: 2 DOF)
3. Consider balance and stability in the design
4. Add appropriate sensors for locomotion (IMU, force/torque, joint encoders)

### Walking-Specific Considerations
- Hip joints with abduction/adduction for lateral stability
- Ankle joints for foot orientation control
- Proper weight distribution
- Appropriate link lengths and masses

### Expected Outcome
A humanoid model designed specifically for bipedal locomotion with appropriate kinematics.

## Challenge Exercise: Complete Humanoid Robot

### Objective
Integrate all learned concepts into a complete humanoid robot.

### Requirements
- Full body model (head, torso, arms, legs)
- Realistic joint limits based on human anatomy
- Integrated sensors (cameras, IMU, force/torque)
- Proper transmissions for control
- Optimized for both visualization and simulation
- Gazebo integration with appropriate plugins
- Multiple resolution variants
- Documentation for all design choices

### Features to Include
- 30+ degrees of freedom
- Realistic proportions
- Functional hands with multiple DOF
- Integrated sensor suite
- Proper center of mass placement
- Collision avoidance considerations

### Expected Outcome
A comprehensive humanoid robot model that demonstrates mastery of URDF concepts and humanoid modeling principles.

## Summary

These exercises progress from basic URDF concepts to advanced humanoid modeling techniques, providing hands-on experience with:
- Basic robot structure creation
- Anatomically realistic joint limits
- Sensor integration
- Simulation optimization
- Performance considerations
- Application-specific design

Completing these exercises will provide practical experience with humanoid modeling for both simulation and real-world applications.