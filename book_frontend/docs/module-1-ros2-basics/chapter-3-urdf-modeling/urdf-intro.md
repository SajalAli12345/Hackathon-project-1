---
title: "URDF Introduction - Unified Robot Description Format"
---

# URDF Introduction: Unified Robot Description Format

## Overview

URDF (Unified Robot Description Format) is an XML-based format used in ROS to describe robot models. It defines the physical and visual properties of robots, including their structure, joints, and inertial characteristics. URDF is essential for robot simulation, visualization, and motion planning.

## URDF Structure

A URDF file has a hierarchical structure with the following main components:

### Robot Element
The root element of every URDF file:
```xml
<robot name="robot_name">
  <!-- Robot components go here -->
</robot>
```

### Links
Links represent rigid bodies in the robot:
```xml
<link name="link_name">
  <visual>
    <!-- Visual properties -->
  </visual>
  <collision>
    <!-- Collision properties -->
  </collision>
  <inertial>
    <!-- Mass and inertia properties -->
  </inertial>
</link>
```

### Joints
Joints connect links and define their movement:
```xml
<joint name="joint_name" type="joint_type">
  <parent link="parent_link_name"/>
  <child link="child_link_name"/>
  <origin xyz="x y z" rpy="roll pitch yaw"/>
  <!-- Joint-specific properties -->
</joint>
```

## Link Components

### Visual Properties
Define how the link appears in visualization:
```xml
<visual>
  <origin xyz="0 0 0" rpy="0 0 0"/>
  <geometry>
    <box size="1 1 1"/>
    <!-- or <cylinder radius="0.5" length="1"/> -->
    <!-- or <sphere radius="0.5"/> -->
    <!-- or <mesh filename="package://path/to/mesh.stl"/> -->
  </geometry>
  <material name="color_name">
    <color rgba="1 0 0 1"/> <!-- Red with full opacity -->
  </material>
</visual>
```

### Collision Properties
Define collision detection geometry:
```xml
<collision>
  <origin xyz="0 0 0" rpy="0 0 0"/>
  <geometry>
    <box size="1 1 1"/>
    <!-- Usually simpler geometry than visual for performance -->
  </geometry>
</collision>
```

### Inertial Properties
Define physical properties for simulation:
```xml
<inertial>
  <mass value="1.0"/>
  <origin xyz="0 0 0" rpy="0 0 0"/>
  <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
</inertial>
```

## Joint Types

### Fixed Joint
No movement between parent and child:
```xml
<joint name="fixed_joint" type="fixed">
  <parent link="parent_link"/>
  <child link="child_link"/>
</joint>
```

### Revolute Joint
Rotational movement around a single axis:
```xml
<joint name="revolute_joint" type="revolute">
  <parent link="parent_link"/>
  <child link="child_link"/>
  <axis xyz="0 0 1"/>
  <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
</joint>
```

### Continuous Joint
Unlimited rotational movement:
```xml
<joint name="continuous_joint" type="continuous">
  <parent link="parent_link"/>
  <child link="child_link"/>
  <axis xyz="0 0 1"/>
</joint>
```

### Prismatic Joint
Linear movement along an axis:
```xml
<joint name="prismatic_joint" type="prismatic">
  <parent link="parent_link"/>
  <child link="child_link"/>
  <axis xyz="0 0 1"/>
  <limit lower="0" upper="1.0" effort="100" velocity="1"/>
</joint>
```

## Complete URDF Example

Here's a simple robot URDF:
```xml
<?xml version="1.0"?>
<robot name="simple_robot">
  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <cylinder length="0.6" radius="0.2"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 0.8"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.6" radius="0.2"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="10"/>
      <origin xyz="0 0 0"/>
      <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
    </inertial>
  </link>

  <!-- Child link connected via joint -->
  <joint name="base_to_top" type="fixed">
    <parent link="base_link"/>
    <child link="top_plate"/>
    <origin xyz="0 0 0.3"/>
  </joint>

  <link name="top_plate">
    <visual>
      <geometry>
        <cylinder length="0.1" radius="0.25"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 0.8"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.1" radius="0.25"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2"/>
      <origin xyz="0 0 0"/>
      <inertia ixx="0.1" ixy="0.0" ixz="0.0" iyy="0.1" iyz="0.0" izz="0.1"/>
    </inertial>
  </link>
</robot>
```

## URDF Tools

### Validation
Validate URDF files for syntax errors:
```bash
check_urdf robot.urdf
```

### Visualization
Visualize URDF in RViz:
```bash
ros2 run rviz2 rviz2
```

### Parsing
Parse and inspect URDF programmatically:
```python
import urdf_parser_py.urdf as urdf
robot = urdf.Robot.from_xml_file('robot.urdf')
```

## Best Practices

### File Organization
- Use meaningful names for links and joints
- Organize files in a logical directory structure
- Use package:// URLs for mesh files
- Keep URDF files human-readable with proper indentation

### Performance Considerations
- Use simple collision geometry when possible
- Limit the number of visual elements
- Use appropriate mesh resolution
- Consider using `<gazebo>` tags for simulation-specific properties

### Humanoid-Specific Considerations
- Model joints with appropriate limits based on human anatomy
- Use symmetric structures for arms and legs
- Consider weight distribution for realistic simulation
- Include safety limits to prevent self-collision

## Common Issues and Troubleshooting

### Self-Collision
- Check joint limits and ranges of motion
- Add collision filters between adjacent links
- Use appropriate padding in collision geometry

### Invalid URDF
- Ensure all links are connected to the tree structure
- Verify joint parent/child relationships
- Check for proper XML syntax

### Simulation Issues
- Verify inertial properties are realistic
- Check that the robot has a proper base link
- Ensure joint limits are appropriate for the intended motion

## URDF vs. SDF

While URDF is used in ROS environments, SDF (Simulation Description Format) is used in Gazebo. For compatibility with both Gazebo Classic and Ignition Gazebo/Harmonic, consider using the appropriate format or conversion tools when needed.

## Summary

URDF provides a standardized way to describe robot models in ROS environments. Understanding URDF structure, components, and best practices is essential for creating accurate robot models for simulation and control. The hierarchical structure of links and joints allows for complex robot descriptions while maintaining compatibility across different ROS tools and simulation environments.