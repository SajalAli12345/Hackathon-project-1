---
sidebar_position: 3
title: 'Environment Modeling'
---

# Environment Modeling

## Overview

In this section, you'll learn how to create and configure environment models for your humanoid robot simulations in Gazebo. This includes setting up obstacles, terrain variations, and other environmental factors that affect robot behavior.

## Learning Objectives

By the end of this section, you will be able to:

- Create basic environment models in Gazebo
- Add obstacles and terrain variations to simulation worlds
- Configure environmental properties for realistic interaction
- Test robot responses to different environmental conditions

## Basic Environment Elements

### Ground Plane

The ground plane is the most fundamental element in any Gazebo environment. Here's how to define a custom ground plane:

```xml
<model name="custom_ground_plane">
  <static>true</static>
  <link name="link">
    <collision name="collision">
      <geometry>
        <plane>
          <normal>0 0 1</normal>
        </plane>
      </geometry>
      <surface>
        <friction>
          <ode>
            <mu>1.0</mu>
            <mu2>1.0</mu2>
          </ode>
        </friction>
      </surface>
    </collision>
    <visual name="visual">
      <geometry>
        <plane>
          <normal>0 0 1</normal>
          <size>10 10</size>
        </plane>
      </geometry>
      <material>
        <ambient>0.7 0.7 0.7 1</ambient>
        <diffuse>0.7 0.7 0.7 1</diffuse>
        <specular>0.3 0.3 0.3 1</specular>
      </material>
    </visual>
  </link>
</model>
```

### Adding Obstacles

Obstacles can be simple geometric shapes or complex models:

```xml
<model name="obstacle_box">
  <pose>2 0 0.5 0 0 0</pose>
  <link name="link">
    <collision name="collision">
      <geometry>
        <box>
          <size>0.5 0.5 1.0</size>
        </box>
      </geometry>
      <surface>
        <friction>
          <ode>
            <mu>0.8</mu>
            <mu2>0.8</mu2>
          </ode>
        </friction>
      </surface>
    </collision>
    <visual name="visual">
      <geometry>
        <box>
          <size>0.5 0.5 1.0</size>
        </box>
      </geometry>
      <material>
        <ambient>0.8 0.4 0.0 1</ambient>
        <diffuse>0.8 0.4 0.0 1</diffuse>
      </material>
    </visual>
    <inertial>
      <mass>10.0</mass>
      <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
    </inertial>
  </link>
</model>
```

## Creating a Complete Environment

Here's an example of a more complex environment with multiple elements:

```xml
<?xml version="1.0"?>
<sdf version="1.7">
  <world name="humanoid_obstacle_course">
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Simple humanoid robot -->
    <include>
      <uri>model://simple_humanoid</uri>
      <pose>0 0 1 0 0 0</pose>
    </include>

    <!-- Obstacle 1: Box -->
    <model name="obstacle_box">
      <pose>2 0 0.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box><size>0.5 0.5 1.0</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.5 0.5 1.0</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.4 0.0 1</ambient>
            <diffuse>0.8 0.4 0.0 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>10.0</mass>
          <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
        </inertial>
      </link>
    </model>

    <!-- Obstacle 2: Cylinder -->
    <model name="obstacle_cylinder">
      <pose>-2 1 0.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <cylinder><radius>0.3</radius><length>1.0</length></cylinder>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <cylinder><radius>0.3</radius><length>1.0</length></cylinder>
          </geometry>
          <material>
            <ambient>0.0 0.8 0.4 1</ambient>
            <diffuse>0.0 0.8 0.4 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>10.0</mass>
          <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
        </inertial>
      </link>
    </model>

    <!-- Ramp for testing inclines -->
    <model name="ramp">
      <pose>0 -2 0 0 0 0.3</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <mesh><uri>model://ramp/meshes/ramp.dae</uri></mesh>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <mesh><uri>model://ramp/meshes/ramp.dae</uri></mesh>
          </geometry>
        </visual>
        <inertial>
          <mass>50.0</mass>
          <inertia ixx="10.0" ixy="0.0" ixz="0.0" iyy="10.0" iyz="0.0" izz="10.0"/>
        </inertial>
      </link>
    </model>
  </world>
</sdf>
```

## Terrain Modeling

For more complex terrain, you can use heightmap models:

```xml
<model name="terrain">
  <static>true</static>
  <link name="link">
    <collision name="collision">
      <geometry>
        <heightmap>
          <uri>file://path/to/heightmap.png</uri>
          <size>10 10 2</size>
          <pos>0 0 0</pos>
        </heightmap>
      </geometry>
    </collision>
    <visual name="visual">
      <geometry>
        <heightmap>
          <uri>file://path/to/texture.png</uri>
          <size>10 10 2</size>
          <pos>0 0 0</pos>
        </heightmap>
      </geometry>
    </visual>
  </link>
</model>
```

## Hands-On Exercise: Create an Obstacle Course

### Step 1: Design Your Environment

Create a world file named `obstacle_course.world` with:
- A humanoid robot at the starting position
- At least 3 different types of obstacles
- A goal area or target

### Step 2: Test Robot Navigation

1. Launch your world file:
   ```bash
   gazebo ~/.gazebo/worlds/obstacle_course.world
   ```

2. Observe how the humanoid robot interacts with the environment
3. Adjust obstacle positions and properties as needed

### Step 3: Performance Testing

Test your environment on mid-range hardware and optimize:
- Reduce the number of complex geometries if needed
- Adjust physics parameters for better performance
- Simplify collision meshes where possible

## Environmental Effects

### Lighting

You can add different light sources to your environment:

```xml
<light name="spotlight" type="spot">
  <pose>0 -5 5 0 0.5 0</pose>
  <diffuse>1 1 1 1</diffuse>
  <specular>0.5 0.5 0.5 1</specular>
  <attenuation>
    <range>10</range>
    <constant>0.5</constant>
    <linear>0.1</linear>
    <quadratic>0.05</quadratic>
  </attenuation>
  <direction>-0.1 0.5 -1</direction>
  <spot>
    <inner_angle>0.5</inner_angle>
    <outer_angle>1.0</outer_angle>
    <falloff>1.0</falloff>
  </spot>
</light>
```

### Atmospheric Effects

Add fog to simulate different visibility conditions:

```xml
<scene>
  <ambient>0.4 0.4 0.4 1</ambient>
  <background>0.7 0.7 0.7 1</background>
  <fog>
    <type>linear</type>
    <color>0.8 0.8 0.8 1</color>
    <density>0.01</density>
    <range>5 20</range>
  </fog>
</scene>
```

## Assessment

After completing this section, you should be able to:
1. Create basic environment models in Gazebo
2. Add obstacles and terrain variations to simulation worlds
3. Configure environmental properties for realistic interaction
4. Test robot responses to different environmental conditions
5. Optimize environment models for performance on mid-range hardware

## Troubleshooting Common Issues

### Objects Not Colliding Properly
- Verify that both objects have collision elements defined
- Check that static objects have `<static>true</static>` if appropriate
- Ensure proper mass and inertia values

### Performance Issues with Complex Environments
- Simplify collision geometries where possible
- Reduce the number of dynamic objects
- Adjust physics engine parameters for better performance

## Next Steps

Continue to the exercises section to practice what you've learned in this chapter.