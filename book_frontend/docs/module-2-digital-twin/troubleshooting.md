---
sidebar_position: 6
title: 'Module 2 Troubleshooting'
---

# Module 2 Troubleshooting: The Digital Twin (Gazebo & Unity)

## Overview

This troubleshooting guide covers common issues and solutions for the digital twin implementation using Gazebo and Unity. Use this guide when you encounter problems with physics simulation, visual rendering, or sensor simulation.

## Gazebo Physics Simulation Issues

### Common Problems and Solutions

#### Objects Falling Through Ground
**Problem**: Robot or other objects fall through the ground plane or other static objects.

**Solutions**:
1. Verify that the ground plane has proper collision geometry defined in the world file
2. Check that static objects have `<static>true</static>` tag
3. Ensure collision geometry is properly defined for all objects
4. Increase contact surface layer in physics settings:
   ```xml
   <physics type="ode">
     <ode>
       <constraints>
         <contact_surface_layer>0.002</contact_surface_layer>
       </constraints>
     </ode>
   </physics>
   ```

#### Unstable Physics Simulation
**Problem**: Objects jitter, vibrate, or behave unpredictably.

**Solutions**:
1. Reduce the max_step_size in physics configuration:
   ```xml
   <physics type="ode">
     <max_step_size>0.001</max_step_size>
   </physics>
   ```
2. Adjust solver parameters (reduce iters and increase sor):
   ```xml
   <solver>
     <iters>20</iters>
     <sor>1.2</sor>
   </solver>
   ```
3. Verify mass and inertia values in URDF are physically realistic
4. Check that collision meshes are properly defined and not too complex

#### Robot Model Not Loading Properly
**Problem**: Robot model appears deformed, missing parts, or doesn't spawn correctly.

**Solutions**:
1. Validate URDF file with `check_urdf` command
2. Verify all joint limits and positions are within reasonable ranges
3. Check that all mesh files referenced in URDF are accessible
4. Ensure proper parent-child relationships between links
5. Verify that the robot model is not self-colliding at default positions

## Unity Rendering Issues

### Common Problems and Solutions

#### Performance Problems
**Problem**: Low frame rate or stuttering in Unity scenes.

**Solutions**:
1. Reduce the complexity of 3D models (use simpler meshes)
2. Implement Level of Detail (LOD) systems for complex objects
3. Reduce the number of active lights in the scene
4. Use occlusion culling for large environments
5. Optimize materials and shaders for better performance
6. Reduce the number of points displayed for sensor visualization

#### Materials Not Applying Correctly
**Problem**: Robot or environment materials appear incorrect or missing.

**Solutions**:
1. Verify that all materials are properly assigned to renderers
2. Check that material properties (shaders, textures) are correctly configured
3. Ensure texture paths are valid and accessible
4. Verify that the rendering pipeline is properly configured (URP/HDRP)
5. Check that lighting conditions are appropriate for material visualization

#### Camera Controls Not Working
**Problem**: Orbit camera or other camera controls are unresponsive or behave unexpectedly.

**Solutions**:
1. Verify that camera scripts are properly attached to camera objects
2. Check that target transforms are correctly assigned
3. Ensure mouse input is not being captured by UI elements
4. Verify that cursor locking is properly configured if used
5. Check that input axes are properly configured in Unity Input Manager

## Sensor Simulation Issues

### Common Problems and Solutions

#### LiDAR Not Detecting Objects
**Problem**: LiDAR sensor returns empty or incorrect data.

**Solutions**:
1. Verify that objects have proper collision geometry defined
2. Check that the LiDAR sensor is properly positioned and oriented
3. Ensure sensor parameters (range, resolution) are appropriate
4. Verify that the Gazebo ray sensor plugin is properly loaded
5. Check that objects are within the sensor's field of view and range

#### Depth Camera Issues
**Problem**: Depth camera produces incorrect or missing depth data.

**Solutions**:
1. Verify camera parameters (resolution, FOV, clipping distances) are correctly set
2. Check that the depth camera plugin is properly configured
3. Ensure objects are within the camera's depth range
4. Verify that the OpenNI/Kinect plugin is properly loaded
5. Check for proper lighting conditions if using stereo cameras

#### IMU Data Inconsistencies
**Problem**: IMU readings don't match expected values or robot motion.

**Solutions**:
1. Verify that IMU is properly attached to the correct robot link
2. Check that the IMU plugin is properly configured with correct frame names
3. Ensure physics simulation is stable (unstable physics affects IMU readings)
4. Verify that gravity is properly configured in Gazebo
5. Check for proper coordinate frame alignment

## Integration Issues

### Common Problems and Solutions

#### Gazebo-Unity Communication Problems
**Problem**: Data not synchronizing properly between Gazebo and Unity.

**Solutions**:
1. Verify that ROS bridge (rosbridge) is properly configured and running
2. Check that topic names and message types match between systems
3. Ensure proper network configuration if systems run on different machines
4. Verify that message rates are appropriate for real-time performance
5. Check for any middleware (ROS/ROS2) compatibility issues

#### Synchronization Issues
**Problem**: Physics simulation and visual rendering are out of sync.

**Solutions**:
1. Ensure both systems use the same time base when possible
2. Implement proper interpolation for smooth visualization
3. Check that update rates are consistent between systems
4. Verify that transform data is properly synchronized
5. Consider implementing a time offset compensation if needed

## Performance Optimization

### General Performance Tips

#### For Gazebo:
1. **Reduce Update Rates**: Lower physics and sensor update rates if real-time performance is not critical
2. **Simplify Models**: Use simpler collision and visual meshes when possible
3. **Limit Complex Sensors**: Reduce the resolution and range of sensors if performance is poor
4. **Optimize World Files**: Remove unnecessary objects and use simpler geometries

#### For Unity:
1. **Use Object Pooling**: Reuse objects instead of creating/destroying frequently
2. **Implement Culling**: Use frustum and occlusion culling for large environments
3. **Optimize Shaders**: Use simpler shaders for real-time applications
4. **Reduce Draw Calls**: Batch similar objects and use atlasing for textures

### Hardware-Specific Issues

#### Low-End Hardware Problems:
1. Reduce visual quality settings in Unity
2. Use simpler robot models with fewer polygons
3. Lower sensor resolutions and update rates
4. Implement aggressive Level of Detail (LOD) systems
5. Reduce the number of active lights and effects

#### Graphics Driver Issues:
1. Update graphics drivers to the latest version
2. Verify that Unity is using the correct graphics adapter
3. Check that Gazebo has proper OpenGL support
4. Ensure compatibility with GPU compute capabilities if using advanced features

## Testing and Validation

### How to Verify Your Setup

#### Physics Simulation Verification:
1. Test basic robot movement and collision detection
2. Verify gravity and other physics parameters are correct
3. Test with simple shapes before complex models
4. Validate that robot behavior matches expected physics

#### Visual Rendering Verification:
1. Check that all robot parts are visible and properly textured
2. Verify camera controls work smoothly
3. Test lighting and shadows in various conditions
4. Ensure visual quality meets requirements

#### Sensor Simulation Verification:
1. Test each sensor type individually
2. Verify sensor data reflects actual environment
3. Check data accuracy and noise characteristics
4. Validate sensor ranges and fields of view

## Getting Help

### When to Seek Additional Support

Contact support or community resources when:
- Basic troubleshooting steps don't resolve the issue
- Encountering unexpected behavior not covered in this guide
- Performance issues persist despite optimization attempts
- Integration problems between systems remain unresolved

### Useful Diagnostic Commands

For Gazebo:
```bash
gz topic -l  # List available topics
gz stats     # Check simulation performance
```

For ROS integration:
```bash
rostopic list     # List ROS topics
rostopic echo     # Monitor topic data
rosnode list      # List active nodes
```

### Documentation References

- [Gazebo Documentation](http://gazebosim.org/tutorials)
- [Unity Documentation](https://docs.unity3d.com/)
- [ROS Robot Setup Tutorials](http://wiki.ros.org/urdf/Tutorials)

## Quick Reference

### Common Error Messages

- **"Object fell through world"**: Check collision geometry and physics parameters
- **"Model not found"**: Verify model paths and GAZEBO_MODEL_PATH
- **"Plugin failed to load"**: Check plugin dependencies and paths
- **"Low FPS"**: Apply performance optimization techniques
- **"NaN in simulation"**: Check for division by zero or invalid calculations

This troubleshooting guide will be updated as new issues are identified. If you encounter a problem not covered here, please document the issue and solution for future reference.