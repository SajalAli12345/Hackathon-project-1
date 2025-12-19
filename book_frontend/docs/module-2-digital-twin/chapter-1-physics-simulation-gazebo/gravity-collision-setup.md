---
sidebar_position: 2
title: 'Gravity and Collision Setup'
---

# Gravity and Collision Setup

## Overview

In this section, you'll learn how to configure gravity parameters and set up collision detection in Gazebo for realistic humanoid robot physics simulation.

## Learning Objectives

By the end of this section, you will be able to:

- Configure gravity parameters in Gazebo
- Set up collision detection for accurate interaction modeling
- Adjust physics properties for different simulation scenarios
- Test and validate physics configurations

## Understanding Gravity in Gazebo

Gazebo simulates gravity by applying a constant downward acceleration to all objects in the simulation. The default gravity value is -9.8 m/s² (Earth's gravity), but this can be adjusted for different scenarios.

### Setting Gravity Parameters

To set gravity in Gazebo, you can modify the world file or configure it through ROS 2 parameters. Here's an example world file with custom gravity settings:

```xml
<?xml version="1.0"?>
<sdf version="1.7">
  <world name="humanoid_world">
    <!-- Set gravity to Earth's gravity -->
    <gravity>0 0 -9.8</gravity>

    <!-- Physics engine configuration -->
    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000.0</real_time_update_rate>
      <ode>
        <solver>
          <type>quick</type>
          <iters>10</iters>
          <sor>1.3</sor>
        </solver>
        <constraints>
          <cfm>0.0</cfm>
          <erp>0.2</erp>
          <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
          <contact_surface_layer>0.001</contact_surface_layer>
        </constraints>
      </ode>
    </physics>

    <!-- Include the ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Include the sun -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Add a simple humanoid robot -->
    <include>
      <uri>model://simple_humanoid</uri>
      <pose>0 0 1 0 0 0</pose>
    </include>
  </world>
</sdf>
```

## Collision Detection Configuration

Collision detection in Gazebo is handled by the physics engine and can be fine-tuned for accuracy and performance:

### Collision Properties in URDF

In your URDF model, you can specify collision properties for each link:

```xml
<link name="link_name">
  <collision>
    <origin xyz="0 0 0" rpy="0 0 0"/>
    <geometry>
      <box size="0.1 0.1 0.1"/>
    </geometry>
  </collision>
</link>
```

### Surface Properties

You can also specify surface properties that affect how objects interact:

```xml
<link name="link_name">
  <collision>
    <geometry>
      <box size="0.1 0.1 0.1"/>
    </geometry>
    <surface>
      <friction>
        <ode>
          <mu>1.0</mu>
          <mu2>1.0</mu2>
        </ode>
      </friction>
      <bounce>
        <restitution_coefficient>0.0</restitution_coefficient>
        <threshold>100000.0</threshold>
      </bounce>
      <contact>
        <ode>
          <soft_cfm>0.0</soft_cfm>
          <soft_erp>0.2</soft_erp>
          <kp>1000000.0</kp>
          <kd>100.0</kd>
          <max_vel>100.0</max_vel>
          <min_depth>0.001</min_depth>
        </ode>
      </contact>
    </surface>
  </collision>
</link>
```

## Hands-On Exercise: Basic Physics Configuration

### Step 1: Create a Custom World File

1. Create a new directory for your world files:
   ```bash
   mkdir -p ~/.gazebo/worlds
   ```

2. Create a world file named `humanoid_physics.world` with the content shown above

### Step 2: Launch Gazebo with Your World

```bash
gazebo ~/.gazebo/worlds/humanoid_physics.world
```

### Step 3: Test Different Gravity Settings

1. Modify the gravity values in your world file
2. Try values like:
   - `0 0 -4.9` (Half Earth's gravity)
   - `0 0 -19.6` (Double Earth's gravity)
   - `0 0 0` (Zero gravity)
3. Launch Gazebo with each configuration and observe the differences

## Performance Optimization Tips

For mid-range consumer hardware:

1. **Reduce simulation step size**: Use 0.001 or 0.01 for max_step_size
2. **Adjust real-time factor**: Lower values (0.5-0.8) can improve stability
3. **Limit complex geometries**: Use simpler collision shapes when possible
4. **Reduce update rate**: Lower real_time_update_rate for better performance

## Troubleshooting Common Issues

### Objects Falling Through Ground
- Check that your ground plane is properly configured
- Verify collision properties are set for both the ground and the object
- Increase contact surface layer value in physics settings

### Unstable Physics Simulation
- Reduce the max_step_size
- Adjust solver parameters (iters, sor)
- Verify mass and inertia values in URDF

## Assessment

After completing this section, you should be able to:
1. Configure gravity parameters in a Gazebo world file
2. Set up collision detection for a humanoid robot model
3. Adjust physics properties for different simulation scenarios
4. Optimize physics settings for performance on mid-range hardware

## Next Steps

Continue to the next section to learn about environment modeling in Gazebo.