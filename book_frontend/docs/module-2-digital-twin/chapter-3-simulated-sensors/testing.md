---
sidebar_position: 9
title: 'Testing Sensor Simulation'
---

# Testing Sensor Simulation

## Overview

This guide provides comprehensive procedures for testing all three sensor types (LiDAR, depth camera, and IMU) in your digital twin environment. Testing ensures that sensor data is realistic, accurate, and suitable for robotics perception tasks.

## Test Environment Setup

### 1. Test Scene Configuration

Create a standardized test environment with the following elements:
- **Static Objects**: Cubes, cylinders, and spheres at known positions
- **Dynamic Objects**: Moving objects to test temporal consistency
- **Lighting Conditions**: Varying lighting to test sensor robustness
- **Ground Truth**: Known positions and orientations for validation

### 2. Test Robot Configuration

Configure your robot with sensors mounted in standard positions:
- **LiDAR**: On top of the robot, 1m above ground
- **Depth Camera**: At head level (0.8m), facing forward
- **IMU**: At robot center of mass, aligned with robot frame

## LiDAR Sensor Testing

### 1. Range Accuracy Test

#### Objective
Verify that LiDAR measurements match actual distances in the environment.

#### Procedure
1. Place objects at known distances (0.5m, 1m, 2m, 5m, 10m)
2. Position the robot at fixed locations relative to these objects
3. Record LiDAR scan data
4. Compare measured distances with ground truth
5. Calculate accuracy statistics (mean error, standard deviation)

#### Expected Results
- Mean error: < 0.05m
- Standard deviation: < 0.02m
- Maximum range: Within 5% of configured range

### 2. Angular Resolution Test

#### Objective
Verify that angular resolution matches configuration parameters.

#### Procedure
1. Place a thin vertical object (e.g., pole) in the environment
2. Rotate the robot and record multiple scans of the object
3. Measure the angular width of the detected object
4. Compare with expected resolution based on configuration

#### Expected Results
- Angular resolution: Within 10% of configured value
- Consistent detection across multiple scans

### 3. Field of View Test

#### Objective
Verify that the LiDAR covers the expected angular range.

#### Procedure
1. Place objects at the edges of the expected field of view
2. Verify detection of objects at minimum and maximum angles
3. Check for consistent coverage across the entire field

#### Expected Results
- Full field of view coverage
- No blind spots within specified range

## Depth Camera Testing

### 1. Depth Accuracy Test

#### Objective
Verify that depth measurements match actual distances.

#### Procedure
1. Place planar surfaces at known distances
2. Capture depth images of these surfaces
3. Compare depth values with ground truth measurements
4. Analyze accuracy across the entire depth range

#### Expected Results
- Mean depth error: < 0.05m for close objects, < 0.1m for distant objects
- Consistent accuracy across image plane
- No systematic biases

### 2. Image Quality Test

#### Objective
Verify that RGB and depth images are properly aligned and of sufficient quality.

#### Procedure
1. Capture images of textured and non-textured surfaces
2. Verify that RGB and depth images are spatially aligned
3. Check for image artifacts, noise, or distortion
4. Verify that images are captured at expected resolution

#### Expected Results
- Proper RGB-depth alignment
- No significant artifacts or noise
- Expected resolution and frame rate

### 3. Point Cloud Generation Test

#### Objective
Verify that depth images can be converted to accurate 3D point clouds.

#### Procedure
1. Convert depth images to point clouds using camera intrinsics
2. Compare 3D point cloud geometry with ground truth
3. Verify that point cloud density matches expectations

#### Expected Results
- Accurate 3D reconstruction
- Consistent point density
- Proper coordinate system alignment

## IMU Sensor Testing

### 1. Acceleration Accuracy Test

#### Objective
Verify that linear acceleration measurements are accurate.

#### Procedure
1. Place robot in static position
2. Verify that acceleration readings are near gravitational acceleration (9.81 m/s²) in appropriate direction
3. Move robot with known accelerations
4. Compare measured accelerations with ground truth

#### Expected Results
- Static acceleration: ~9.81 m/s² in gravity direction
- Dynamic acceleration: Within 0.1 m/s² of expected values

### 2. Orientation Accuracy Test

#### Objective
Verify that orientation measurements are accurate.

#### Procedure
1. Orient robot to known positions (0°, 90°, 180°, 270° in each axis)
2. Record IMU orientation data
3. Compare with ground truth orientations
4. Test orientation changes over time

#### Expected Results
- Orientation accuracy: < 1° for static positions
- Consistent behavior during motion
- No drift in static conditions

### 3. Gyroscope Accuracy Test

#### Objective
Verify that angular velocity measurements are accurate.

#### Procedure
1. Rotate robot with known angular velocities
2. Record gyroscope data
3. Compare measured angular velocities with expected values
4. Test integration of angular velocity to orientation

#### Expected Results
- Angular velocity accuracy: < 0.1 rad/s
- Consistent integration to orientation
- No drift in static conditions

## Multi-Sensor Integration Testing

### 1. Temporal Synchronization Test

#### Objective
Verify that data from different sensors is properly synchronized in time.

#### Procedure
1. Move robot in a known trajectory
2. Record synchronized data from all sensors
3. Verify that sensor data corresponds to the same time periods
4. Check for consistent timing relationships

#### Expected Results
- Proper temporal alignment of sensor data
- Consistent timing relationships
- No significant delays between sensors

### 2. Spatial Consistency Test

#### Objective
Verify that sensor data is spatially consistent with robot position and orientation.

#### Procedure
1. Move robot to known positions
2. Verify that sensor data reflects the robot's actual position
3. Check that sensor mounting positions are correctly accounted for
4. Validate coordinate system transformations

#### Expected Results
- Spatially consistent sensor data
- Correct transformation from sensor to robot frames
- Proper handling of sensor mounting positions

## Performance Testing

### 1. Update Rate Verification

#### Objective
Verify that sensors publish data at expected rates.

#### Procedure
1. Monitor sensor topics for 1 minute
2. Count messages per second
3. Verify that rates match configuration parameters
4. Check for consistent timing

#### Expected Results
- Update rates within 5% of configured values
- Consistent timing with minimal jitter

### 2. Resource Usage Test

#### Objective
Verify that sensor simulation runs efficiently.

#### Procedure
1. Monitor CPU and memory usage during simulation
2. Test with different numbers of sensors active
3. Verify that simulation maintains target frame rate
4. Check for memory leaks over extended periods

#### Expected Results
- CPU usage < 80% with all sensors active
- No memory leaks
- Consistent frame rate (>30 FPS)

### 3. Network Bandwidth Test

#### Objective
Verify that sensor data transmission doesn't overload network.

#### Procedure
1. Monitor network usage during sensor operation
2. Measure actual data rates for each sensor type
3. Verify that network usage is within acceptable limits
4. Test network reliability under load

#### Expected Results
- Network usage within available bandwidth
- Reliable data transmission
- No packet loss or significant delays

## Validation Procedures

### 1. Ground Truth Comparison

Compare sensor data with known ground truth from the simulation environment:

```python
import rospy
from sensor_msgs.msg import LaserScan, Image, Imu
from nav_msgs.msg import Odometry
import numpy as np

class SensorValidator:
    def __init__(self):
        rospy.init_node('sensor_validator')

        # Subscribe to sensor topics
        rospy.Subscriber('/lidar_scan', LaserScan, self.lidar_callback)
        rospy.Subscriber('/depth_camera/depth/image_raw', Image, self.depth_callback)
        rospy.Subscriber('/imu/data', Imu, self.imu_callback)
        rospy.Subscriber('/ground_truth/odometry', Odometry, self.odom_callback)

        self.ground_truth = None

    def lidar_callback(self, scan):
        # Compare with ground truth environment
        expected_distances = self.calculate_expected_distances(scan.angle_min,
                                                              scan.angle_increment,
                                                              len(scan.ranges))
        error = np.mean(np.abs(np.array(scan.ranges) - expected_distances))
        rospy.loginfo(f"Lidar accuracy: {error:.3f}m mean error")

    def calculate_expected_distances(self, angle_min, angle_increment, num_ranges):
        # Calculate expected distances based on ground truth environment
        # Implementation depends on specific test environment
        pass
```

### 2. Statistical Analysis

Perform statistical analysis of sensor data to identify systematic errors:

```python
def analyze_sensor_accuracy(measured_data, ground_truth):
    """
    Analyze sensor accuracy statistics
    """
    errors = measured_data - ground_truth

    statistics = {
        'mean_error': np.mean(errors),
        'std_error': np.std(errors),
        'max_error': np.max(np.abs(errors)),
        'rmse': np.sqrt(np.mean(errors**2)),
        'bias': np.mean(errors)
    }

    return statistics
```

## Troubleshooting Common Issues

### 1. Inaccurate Sensor Readings

- **Check sensor configuration**: Verify that sensor parameters match expected values
- **Validate coordinate systems**: Ensure proper transformations between frames
- **Test sensor mounting**: Verify that sensor positions and orientations are correct

### 2. Performance Problems

- **Reduce sensor resolution**: Lower update rates or resolution if needed
- **Optimize data processing**: Implement efficient data handling in your nodes
- **Monitor resource usage**: Identify bottlenecks in the simulation

### 3. Synchronization Issues

- **Check timing**: Verify that all sensors use proper timestamps
- **Validate message filters**: Ensure proper synchronization of multi-sensor data
- **Test network**: Check for network delays or packet loss

## Quality Assurance Checklist

Before considering sensor simulation complete, verify:

- [ ] LiDAR range accuracy meets specifications
- [ ] Depth camera provides accurate depth measurements
- [ ] IMU provides accurate orientation and acceleration data
- [ ] All sensors publish at expected rates
- [ ] Multi-sensor data is properly synchronized
- [ ] Performance meets target requirements
- [ ] Sensor data is realistic and appropriate for perception tasks
- [ ] Error handling is implemented for sensor failures
- [ ] Documentation is complete and accurate

## Next Steps

After completing sensor testing, you should have a fully functional digital twin with realistic sensor simulation. The next step is to integrate all three chapters into a cohesive learning experience and perform final quality assurance across the entire module.