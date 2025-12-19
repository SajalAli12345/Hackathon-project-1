---
sidebar_position: 5
title: 'Integrated Digital Twin Experience'
---

# Integrated Digital Twin Experience

## Overview

This chapter brings together all three components of the digital twin system: physics simulation (Gazebo), high-fidelity rendering (Unity), and sensor simulation. Students will learn how to create a complete, integrated digital twin that combines realistic physics, immersive visualization, and comprehensive sensor simulation.

## Architecture of the Integrated System

### 1. System Architecture Diagram

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Gazebo        │    │   ROS Bridge     │    │    Unity        │
│  (Physics)      │◄──►│   (Communication)│◄──►│  (Visualization)│
│                 │    │                  │    │                 │
│  • Robot Model  │    │  • WebSockets    │    │  • 3D Models    │
│  • World       │    │  • Message       │    │  • Materials    │
│  • Physics     │    │    Bridge        │    │  • Lighting     │
│  • Sensors     │    │  • TF Transforms │    │  • Animation    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        ▲                       ▲                       ▲
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                │
                        ┌─────────────────┐
                        │   Student       │
                        │   Interface     │
                        │  (Control &    │
                        │   Monitoring)   │
                        └─────────────────┘
```

### 2. Data Flow Architecture

The integrated system operates with the following data flows:

1. **Physics Simulation Loop**: Gazebo calculates robot dynamics and environmental interactions
2. **Sensor Simulation Loop**: Gazebo generates sensor data based on physics state
3. **State Synchronization**: ROS bridge transmits robot states and sensor data to Unity
4. **Visualization Update**: Unity renders the scene based on received states
5. **User Interaction**: User commands flow back through the system to control the robot

## Integration Procedures

### 1. Setting Up the Complete Digital Twin

#### Prerequisites
- Gazebo 11 installed and tested (Chapter 1)
- Unity 2022.3.22f1 LTS installed and tested (Chapter 2)
- ROS 2 Humble Hawksbill installed and configured
- Robot model with URDF description and sensor configurations
- Unity ROS bridge package installed

#### Step-by-Step Setup

1. **Launch Gazebo Environment**
   ```bash
   # Terminal 1: Start ROS core
   ros2 daemon start

   # Terminal 2: Launch Gazebo with robot and sensors
   ros2 launch your_robot_gazebo robot_world.launch.py
   ```

2. **Configure ROS Bridge**
   ```bash
   # Terminal 3: Start ROS bridge server
   ros2 run rosbridge_server rosbridge_websocket --ros-args -p port:=9090
   ```

3. **Launch Unity Application**
   - Open Unity project
   - Configure ROS bridge connection parameters
   - Build and run the Unity application
   - Verify connection to ROS bridge

4. **Verify System Integration**
   - Check that robot movements in Gazebo are reflected in Unity
   - Verify sensor data is being published and received
   - Test bidirectional communication

### 2. Robot Model Consistency

#### URDF to Unity Model Mapping

```xml
<!-- Example URDF snippet -->
<link name="base_link">
  <visual>
    <geometry>
      <mesh filename="package://your_robot_description/meshes/base.dae"/>
    </geometry>
  </visual>
  <collision>
    <geometry>
      <mesh filename="package://your_robot_description/meshes/base_collision.stl"/>
    </geometry>
  </collision>
</link>
```

In Unity, this translates to:
- **Visual Mesh**: Imported as GameObject with appropriate materials
- **Collision Mesh**: Used for Unity's physics system (if needed)
- **Coordinate System**: Converted from ROS (right-handed) to Unity (left-handed)

#### Joint Mapping

```xml
<joint name="joint1" type="revolute">
  <parent link="base_link"/>
  <child link="link1"/>
  <axis xyz="0 0 1"/>
  <limit lower="-1.57" upper="1.57" effort="100" velocity="1.0"/>
</joint>
```

Unity implementation:
```csharp
using UnityEngine;

public class JointController : MonoBehaviour
{
    public string jointName;
    public float minAngle = -90f;  // Converted from radians
    public float maxAngle = 90f;

    private ArticulationBody articulationBody;

    void Start()
    {
        articulationBody = GetComponent<ArticulationBody>();
        ConfigureJointLimits();
    }

    void ConfigureJointLimits()
    {
        ArticulationDrive drive = articulationBody.linearXDrive;
        drive.lowerLimit = minAngle;
        drive.upperLimit = maxAngle;
        drive.forceLimit = 100f;
        articulationBody.linearXDrive = drive;
    }

    public void SetJointPosition(float angle)
    {
        articulationBody.targetRotation = Quaternion.Euler(0, 0, angle);
    }
}
```

### 3. Sensor Integration in the Complete System

#### LiDAR Integration
- Gazebo publishes `sensor_msgs/LaserScan` or `sensor_msgs/PointCloud2`
- ROS bridge transmits data to Unity
- Unity visualizes point cloud in 3D space
- Unity can overlay point cloud on camera feed for augmented reality effect

#### Depth Camera Integration
- Gazebo publishes RGB and depth images
- Unity displays both images side-by-side or in split-screen
- Unity can generate 3D point clouds from depth data
- Unity can overlay 3D bounding boxes on detected objects

#### IMU Integration
- Gazebo publishes orientation and acceleration data
- Unity visualizes orientation with attitude indicators
- Unity can show acceleration vectors
- Unity can display orientation in 3D space with the robot model

## Practical Implementation: Complete Digital Twin Example

### 1. Robot Navigation Scenario

Let's implement a complete scenario where a robot navigates through an environment using sensor data:

#### Gazebo Setup
```xml
<!-- Complete robot with all sensors -->
<robot name="integrated_robot">
  <!-- Base and joints as defined in Chapter 1 -->

  <!-- LiDAR sensor -->
  <gazebo reference="lidar_mount">
    <sensor name="lidar" type="ray">
      <ray>
        <scan>
          <horizontal>
            <samples>720</samples>
            <resolution>1</resolution>
            <min_angle>-3.14159</min_angle>
            <max_angle>3.14159</max_angle>
          </horizontal>
        </scan>
        <range>
          <min>0.1</min>
          <max>30.0</max>
          <resolution>0.01</resolution>
        </range>
      </ray>
      <plugin name="lidar_controller" filename="libgazebo_ros_laser.so">
        <topicName>/lidar_scan</topicName>
        <frameName>lidar_link</frameName>
      </plugin>
    </sensor>
  </gazebo>

  <!-- Depth camera -->
  <gazebo reference="camera_mount">
    <sensor name="depth_camera" type="depth">
      <camera>
        <horizontal_fov>1.047</horizontal_fov>
        <image>
          <width>640</width>
          <height>480</height>
          <format>R8G8B8</format>
        </image>
        <clip>
          <near>0.1</near>
          <far>10.0</far>
        </clip>
      </camera>
      <plugin name="camera_controller" filename="libgazebo_ros_openni_kinect.so">
        <cameraName>depth_camera</cameraName>
        <imageTopicName>rgb/image_raw</imageTopicName>
        <depthImageTopicName>depth/image_raw</depthImageTopicName>
        <pointCloudTopicName>depth/points</pointCloudTopicName>
        <frameName>camera_optical_frame</frameName>
      </plugin>
    </sensor>
  </gazebo>

  <!-- IMU sensor -->
  <gazebo reference="imu_mount">
    <sensor name="imu_sensor" type="imu">
      <always_on>true</always_on>
      <update_rate>100</update_rate>
      <plugin name="imu_plugin" filename="libgazebo_ros_imu.so">
        <topicName>/imu/data</topicName>
        <frameName>imu_link</frameName>
      </plugin>
    </sensor>
  </gazebo>
</robot>
```

#### Unity Visualization Script
```csharp
using UnityEngine;
using RosSharp.RosBridgeClient;
using RosSharp.Messages.Sensor_msgs;
using RosSharp.Messages.Geometry_msgs;

public class IntegratedDigitalTwin : MonoBehaviour
{
    [Header("ROS Connection")]
    public string rosBridgeServerUrl = "ws://localhost:9090";

    [Header("Sensor Data")]
    public GameObject pointCloudVisualizer;
    public GameObject cameraFeedDisplay;
    public GameObject imuIndicator;

    private RosSocket rosSocket;
    private PointCloudVisualizer pointCloudVis;
    private CameraFeedVisualizer cameraVis;
    private IMUIndicator imuVis;

    void Start()
    {
        ConnectToRosBridge();
        InitializeVisualizers();
    }

    void ConnectToRosBridge()
    {
        rosSocket = new RosSocket(
            new RosBridgeClient.Protocols.WebSocketNetProtocol(rosBridgeServerUrl));

        // Subscribe to all sensor topics
        rosSocket.Subscribe<LaserScan>("/lidar_scan", ReceiveLidarData);
        rosSocket.Subscribe<Image>("/rgb/image_raw", ReceiveRgbImage);
        rosSocket.Subscribe<PointCloud2>("/depth/points", ReceivePointCloud);
        rosSocket.Subscribe<Imu>("/imu/data", ReceiveImuData);

        // Subscribe to robot state
        rosSocket.Subscribe<Odometry>("/odom", ReceiveOdometry);
    }

    void ReceiveLidarData(LaserScan scanData)
    {
        // Process LiDAR data for visualization
        if (pointCloudVis != null)
        {
            pointCloudVis.UpdateLidarData(scanData);
        }
    }

    void ReceiveRgbImage(Image imageData)
    {
        // Process RGB image for display
        if (cameraVis != null)
        {
            cameraVis.UpdateImageData(imageData);
        }
    }

    void ReceivePointCloud(PointCloud2 pointCloudData)
    {
        // Process 3D point cloud
        if (pointCloudVis != null)
        {
            pointCloudVis.UpdatePointCloud(pointCloudData);
        }
    }

    void ReceiveImuData(Imu imuData)
    {
        // Process IMU data for visualization
        if (imuVis != null)
        {
            imuVis.UpdateOrientation(imuData.orientation);
            imuVis.UpdateAngularVelocity(imuData.angular_velocity);
            imuVis.UpdateLinearAcceleration(imuData.linear_acceleration);
        }
    }

    void ReceiveOdometry(Odometry odomData)
    {
        // Update robot pose in Unity
        Vector3 position = new Vector3(
            (float)odomData.pose.pose.position.x,
            (float)odomData.pose.pose.position.z,  // Convert to Unity Y
            (float)odomData.pose.pose.position.y   // Convert to Unity Z
        );

        Quaternion rotation = new Quaternion(
            (float)odomData.pose.pose.orientation.x,
            (float)odomData.pose.pose.orientation.z,  // Convert to Unity Y
            (float)odomData.pose.pose.orientation.y,  // Convert to Unity Z
            (float)odomData.pose.pose.orientation.w
        );

        transform.position = position;
        transform.rotation = rotation;
    }

    void InitializeVisualizers()
    {
        pointCloudVis = pointCloudVisualizer.GetComponent<PointCloudVisualizer>();
        cameraVis = cameraFeedDisplay.GetComponent<CameraFeedVisualizer>();
        imuVis = imuIndicator.GetComponent<IMUIndicator>();
    }

    void OnDestroy()
    {
        rosSocket?.Close();
    }
}
```

### 2. Performance Optimization for Integrated Systems

#### Resource Management
- **Load Balancing**: Distribute computational load between Gazebo and Unity
- **Data Filtering**: Reduce sensor data resolution for real-time performance
- **LOD Systems**: Use Level of Detail for complex scenes
- **Threading**: Use multi-threading for sensor data processing

#### Synchronization Optimization
- **Fixed Time Steps**: Use consistent time steps across all components
- **Buffer Management**: Implement efficient data buffering
- **Network Optimization**: Minimize data transmission overhead
- **Frame Rate Matching**: Align simulation and visualization rates

## Quality Assurance for Integrated Systems

### 1. Integration Testing Checklist

- [ ] Physics simulation matches visual representation
- [ ] Sensor data is consistent across simulation and reality
- [ ] Timing synchronization is maintained
- [ ] Coordinate systems are properly aligned
- [ ] Performance meets real-time requirements
- [ ] Error handling is implemented for all components
- [ ] Data integrity is maintained across the system

### 2. Validation Procedures

#### Physics-Visual Consistency
1. Move robot in Gazebo and verify identical movement in Unity
2. Check that collisions in Gazebo are reflected in Unity
3. Verify that joint limits are respected in both systems

#### Sensor Data Validation
1. Place objects at known positions and verify sensor readings
2. Compare sensor data with ground truth from simulation
3. Test sensor behavior under various conditions

#### Performance Validation
1. Monitor frame rates in both Gazebo and Unity
2. Check CPU and memory usage across all components
3. Verify network bandwidth usage is within limits

## Advanced Integration Topics

### 1. Multi-Robot Systems
- Extending the architecture for multiple robots
- Managing multiple coordinate frames
- Coordinating sensor data from multiple sources

### 2. Cloud Integration
- Running parts of the system in the cloud
- Remote visualization capabilities
- Distributed simulation architectures

### 3. Machine Learning Integration
- Using sensor data for training ML models
- Integrating trained models back into the simulation
- Real-time inference in the digital twin

## Troubleshooting Integrated Systems

### Common Integration Issues

#### 1. Coordinate System Mismatches
- **Problem**: Robot appears in wrong location or orientation
- **Solution**: Verify TF transforms and coordinate system conversions
- **Debug**: Print transform matrices at each step

#### 2. Timing Desynchronization
- **Problem**: Visual lag or inconsistent sensor data
- **Solution**: Check time synchronization and buffer sizes
- **Debug**: Log timestamps across all components

#### 3. Performance Bottlenecks
- **Problem**: Low frame rates or high latency
- **Solution**: Optimize data processing and transmission
- **Debug**: Profile each component separately

## Best Practices for Integration

1. **Modular Design**: Keep components loosely coupled for easier maintenance
2. **Configuration Management**: Use configuration files for system-wide parameters
3. **Documentation**: Maintain clear documentation of all integration points
4. **Testing**: Implement comprehensive testing at each integration level
5. **Monitoring**: Include monitoring and logging for production use

## Assessment and Evaluation

Students should demonstrate integration skills by:
1. Creating a complete digital twin with physics, visualization, and sensors
2. Validating the consistency between components
3. Optimizing the system for real-time performance
4. Troubleshooting common integration issues
5. Extending the system with additional features

## Next Steps

This concludes the integration of all three chapters into a complete digital twin system. Students now have a comprehensive understanding of how physics simulation, high-fidelity visualization, and sensor simulation work together to create realistic robotic simulation environments. The next step is to explore advanced topics and applications of digital twin technology in robotics.