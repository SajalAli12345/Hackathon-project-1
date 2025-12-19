---
sidebar_position: 2
title: 'Nav2 for Humanoid Navigation'
---

# Nav2 for Humanoid Navigation

## Nav2 Installation and Setup

Nav2 can be installed using various methods depending on your development environment and requirements.

### System Requirements

- **OS**: Ubuntu 20.04/22.04 with ROS 2 Humble Hawksbill
- **Memory**: 8GB+ system RAM (16GB recommended for complex navigation)
- **Storage**: 10GB+ free disk space for Nav2 packages
- **Dependencies**: Properly configured ROS 2 workspace

### Installation Methods

Nav2 supports several installation approaches:

1. **APT Package**: Recommended for standard installations
2. **Docker Container**: For containerized deployments
3. **Source Build**: For custom configurations and development

### APT Package Installation

```bash
# Update package lists
sudo apt update

# Install Nav2 packages
sudo apt install ros-humble-navigation2
sudo apt install ros-humble-nav2-bringup
sudo apt install ros-humble-nav2-gui
sudo apt install ros-humble-nav2-rviz-plugins

# Install additional packages for humanoid navigation
sudo apt install ros-humble-nav2-msgs
sudo apt install ros-humble-nav2-behaviors
sudo apt install ros-humble-nav2-core
```

### Docker Installation

```bash
# Pull the Nav2 Docker image
docker pull osrf/ros:humble-desktop-full

# Run Nav2 container
docker run -it --rm \
  --env="DISPLAY" \
  --env="QT_X11_NO_MITSHM=1" \
  --volume="/tmp/.X11-unix:/tmp/.X11-unix:rw" \
  --network="host" \
  osrf/ros:humble-desktop-full

# Inside the container, install Nav2
sudo apt update
sudo apt install ros-humble-navigation2 ros-humble-nav2-bringup
```

### Source Build

```bash
# Create workspace
mkdir -p ~/nav2_ws/src
cd ~/nav2_ws

# Clone Nav2 repository
git clone -b humble https://github.com/ros-planning/navigation2.git src/navigation2

# Install dependencies
rosdep install --from-paths src --ignore-src -y

# Build Nav2
colcon build --packages-select navigation2
source install/setup.bash
```

## Path Planning Algorithms

### Global Path Planners

Nav2 supports multiple global path planners suitable for humanoid navigation:

1. **NavFn**: Potential field-based planner
2. **Global Planner**: A* implementation
3. **Theta\* Planner**: Any-angle path planning
4. **Custom Humanoid Planners**: Kinematic-aware planning

### NavFn Planner

```yaml
# config/navfn_planner.yaml
planner_server:
  ros__parameters:
    planner_plugin: nav2_navfn_planner/NavfnPlanner
    tolerance: 0.5
    use_astar: false
    allow_unknown: true
    visualize_potential: false
```

### Global Planner (A*)

```yaml
# config/global_planner.yaml
planner_server:
  ros__parameters:
    planner_plugin: nav2_navfn_planner/NavfnPlanner
    NavfnPlanner:
      tolerance: 0.5
      use_astar: true
      allow_unknown: true
```

### Custom Humanoid Path Planner

```cpp
// Example custom planner for humanoid robots
#include <nav2_core/global_planner.hpp>
#include <nav2_costmap_2d/costmap_2d_ros.h>
#include <geometry_msgs/msg/pose_stamped.hpp>
#include <nav_msgs/msg/path.h>

class HumanoidPlanner : public nav2_core::GlobalPlanner
{
public:
    void configure(
        const rclcpp_lifecycle::LifecycleNode::WeakPtr & parent,
        std::string name,
        std::shared_ptr<tf2_ros::Buffer> tf,
        std::shared_ptr<nav2_costmap_2d::Costmap2DROS> costmap_ros) override
    {
        node_ = parent.lock();
        name_ = name;
        tf_ = tf;
        costmap_ros_ = costmap_ros;
        costmap_ = costmap_ros_->getCostmap();
    }

    void cleanup() override {}

    void activate() override {}

    void deactivate() override {}

    nav_msgs::msg::Path createPlan(
        const geometry_msgs::msg::PoseStamped & start,
        const geometry_msgs::msg::PoseStamped & goal) override
    {
        nav_msgs::msg::Path path = nav_msgs::msg::Path();
        path.header.frame_id = "map";
        path.header.stamp = node_->now();

        // Check if start and goal are valid
        if (isGoalValid(start, goal)) {
            // Implement humanoid-aware path planning
            path = planHumanoidPath(start, goal);
        }

        return path;
    }

private:
    bool isGoalValid(
        const geometry_msgs::msg::PoseStamped & start,
        const geometry_msgs::msg::PoseStamped & goal)
    {
        // Check if start and goal are in free space
        unsigned int mx, my;
        costmap_->worldToMap(goal.pose.position.x, goal.pose.position.y, mx, my);
        unsigned char cost = costmap_->getCost(mx, my);

        return cost != nav2_costmap_2d::LETHAL_OBSTACLE &&
               cost != nav2_costmap_2d::NO_INFORMATION;
    }

    nav_msgs::msg::Path planHumanoidPath(
        const geometry_msgs::msg::PoseStamped & start,
        const geometry_msgs::msg::PoseStamped & goal)
    {
        nav_msgs::msg::Path path;
        path.header.frame_id = "map";
        path.header.stamp = node_->now();

        // Implement path planning that considers humanoid kinematics
        // This is a simplified example - real implementation would consider:
        // - Balance constraints
        // - Footstep planning
        // - Center of mass stability
        // - Gait patterns

        // Add start point
        path.poses.push_back(start);

        // Calculate path points (simplified)
        geometry_msgs::msg::PoseStamped current = start;
        double dx = goal.pose.position.x - start.pose.position.x;
        double dy = goal.pose.position.y - start.pose.position.y;
        double distance = sqrt(dx*dx + dy*dy);
        int steps = std::max(1, static_cast<int>(distance / 0.1)); // 0.1m resolution

        for (int i = 1; i <= steps; ++i) {
            geometry_msgs::msg::PoseStamped point = current;
            point.pose.position.x = start.pose.position.x + (dx * i / steps);
            point.pose.position.y = start.pose.position.y + (dy * i / steps);

            // Interpolate orientation
            double angle = atan2(dy, dx);
            point.pose.orientation.z = sin(angle / 2.0);
            point.pose.orientation.w = cos(angle / 2.0);

            path.poses.push_back(point);
        }

        return path;
    }

    rclcpp_lifecycle::LifecycleNode::SharedPtr node_;
    std::string name_;
    std::shared_ptr<tf2_ros::Buffer> tf_;
    std::shared_ptr<nav2_costmap_2d::Costmap2DROS> costmap_ros_;
    nav2_costmap_2d::Costmap2D * costmap_;
};
```

### Local Path Following (Controller)

```yaml
# config/local_planner.yaml
controller_server:
  ros__parameters:
    controller_frequency: 20.0
    min_frequency: 5.0
    max_frequency: 20.0
    controller_plugin_ids: ["FollowPath"]
    controller_plugin_types: ["nav2_mppi_controller::MPPICtrl"]

    FollowPath:
      plugin: "nav2_regulated_pure_pursuit_controller::RegulatedPurePursuitController"
      desired_linear_vel: 0.5
      max_linear_jerk: 0.8
      max_angular_jerk: 1.0
      lookahead_dist: 0.6
      min_lookahead_dist: 0.3
      max_lookahead_dist: 0.9
      lookahead_time: 1.5
      rotate_to_heading_angular_vel: 1.0
      transform_tolerance: 0.1
      use_velocity_scaled_lookahead_dist: false
      min_approach_linear_velocity: 0.05
      approach_velocity_scaling_dist: 0.5
      use_interpolation: true
```

## Locomotion-Aware Navigation

### Humanoid Kinematic Constraints

Humanoid robots have specific kinematic constraints that must be considered in navigation:

- **Limited turning radius**: Cannot rotate in place like wheeled robots
- **Step size limitations**: Maximum distance between consecutive steps
- **Balance requirements**: Must maintain center of mass within support polygon
- **Gait patterns**: Different walking patterns for different speeds/terrains

### Balance-Aware Path Planning

```cpp
// Example balance-aware path planning
#include <nav2_core/global_planner.hpp>
#include <nav2_costmap_2d/costmap_2d_ros.h>
#include <geometry_msgs/msg/pose_stamped.hpp>
#include <nav_msgs/msg/path.h>

class BalanceAwarePlanner : public nav2_core::GlobalPlanner
{
public:
    void configure(
        const rclcpp_lifecycle::LifecycleNode::WeakPtr & parent,
        std::string name,
        std::shared_ptr<tf2_ros::Buffer> tf,
        std::shared_ptr<nav2_costmap_2d::Costmap2DROS> costmap_ros) override
    {
        node_ = parent.lock();
        name_ = name;
        tf_ = tf;
        costmap_ros_ = costmap_ros;
        costmap_ = costmap_ros_->getCostmap();

        // Initialize balance constraints
        initializeBalanceConstraints();
    }

    nav_msgs::msg::Path createPlan(
        const geometry_msgs::msg::PoseStamped & start,
        const geometry_msgs::msg::PoseStamped & goal) override
    {
        nav_msgs::msg::Path path = nav_msgs::msg::Path();
        path.header.frame_id = "map";
        path.header.stamp = node_->now();

        if (isGoalValid(start, goal)) {
            path = planBalanceAwarePath(start, goal);
        }

        return path;
    }

private:
    void initializeBalanceConstraints()
    {
        // Define humanoid balance constraints
        max_step_size_ = 0.3;  // meters
        min_turn_radius_ = 0.2; // meters
        com_height_ = 0.8;     // meters
        foot_separation_ = 0.2; // meters
    }

    nav_msgs::msg::Path planBalanceAwarePath(
        const geometry_msgs::msg::PoseStamped & start,
        const geometry_msgs::msg::PoseStamped & goal)
    {
        nav_msgs::msg::Path path;
        path.header.frame_id = "map";
        path.header.stamp = node_->now();

        // Implement path planning considering balance constraints
        geometry_msgs::msg::PoseStamped current = start;
        path.poses.push_back(current);

        double dx = goal.pose.position.x - current.pose.position.x;
        double dy = goal.pose.position.y - current.pose.position.y;
        double distance = sqrt(dx*dx + dy*dy);

        // Calculate path with balance-aware steps
        int steps = std::max(1, static_cast<int>(distance / max_step_size_));

        for (int i = 1; i <= steps; ++i) {
            geometry_msgs::msg::PoseStamped next_point = current;

            // Calculate next position with step size constraints
            double step_ratio = static_cast<double>(i) / steps;
            next_point.pose.position.x = start.pose.position.x + (dx * step_ratio);
            next_point.pose.position.y = start.pose.position.y + (dy * step_ratio);

            // Ensure step size constraint is maintained
            double dist_to_prev = calculateDistance(path.poses.back(), next_point);
            if (dist_to_prev > max_step_size_) {
                // Adjust to maintain step size constraint
                double angle = atan2(dy, dx);
                next_point.pose.position.x = path.poses.back().pose.position.x +
                    max_step_size_ * cos(angle);
                next_point.pose.position.y = path.poses.back().pose.position.y +
                    max_step_size_ * sin(angle);
            }

            // Interpolate orientation
            double angle = atan2(dy, dx);
            next_point.pose.orientation.z = sin(angle / 2.0);
            next_point.pose.orientation.w = cos(angle / 2.0);

            path.poses.push_back(next_point);
            current = next_point;
        }

        return path;
    }

    double calculateDistance(const geometry_msgs::msg::PoseStamped & p1,
                            const geometry_msgs::msg::PoseStamped & p2)
    {
        double dx = p1.pose.position.x - p2.pose.position.x;
        double dy = p1.pose.position.y - p2.pose.position.y;
        return sqrt(dx*dx + dy*dy);
    }

    double max_step_size_;
    double min_turn_radius_;
    double com_height_;
    double foot_separation_;

    rclcpp_lifecycle::LifecycleNode::SharedPtr node_;
    std::string name_;
    std::shared_ptr<tf2_ros::Buffer> tf_;
    std::shared_ptr<nav2_costmap_2d::Costmap2DROS> costmap_ros_;
    nav2_costmap_2d::Costmap2D * costmap_;
};
```

### Footstep Planning Integration

```python
# Example Python interface for footstep planning
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped, Point
from nav_msgs.msg import Path
from std_msgs.msg import Header
from builtin_interfaces.msg import Time

class FootstepPlannerInterface(Node):
    def __init__(self):
        super().__init__('footstep_planner_interface')

        # Publisher for footstep plans
        self.footstep_pub = self.create_publisher(Path, '/footstep_plan', 10)

        # Subscriber for navigation path
        self.nav_path_sub = self.create_subscription(
            Path, '/plan', self.nav_path_callback, 10)

        # Footstep planning parameters
        self.step_length = 0.3  # meters
        self.step_width = 0.2   # meters
        self.step_height = 0.05 # meters (for step over obstacles)

    def nav_path_callback(self, msg):
        # Convert navigation path to footstep plan
        footstep_path = self.convert_to_footsteps(msg)
        self.footstep_pub.publish(footstep_path)

    def convert_to_footsteps(self, nav_path):
        footstep_path = Path()
        footstep_path.header = Header()
        footstep_path.header.stamp = self.get_clock().now().to_msg()
        footstep_path.header.frame_id = "map"

        if len(nav_path.poses) < 2:
            return footstep_path

        # Generate footsteps along the navigation path
        left_foot = True  # Alternate between left and right foot

        for i in range(len(nav_path.poses) - 1):
            # Calculate intermediate points for foot placement
            start_pose = nav_path.poses[i]
            end_pose = nav_path.poses[i + 1]

            # Calculate distance between poses
            dx = end_pose.pose.position.x - start_pose.pose.position.x
            dy = end_pose.pose.position.y - start_pose.pose.position.y
            distance = (dx**2 + dy**2)**0.5

            # Generate footsteps at appropriate intervals
            num_steps = int(distance / self.step_length) + 1

            for j in range(num_steps):
                step_pose = PoseStamped()
                step_pose.header = Header()
                step_pose.header.stamp = self.get_clock().now().to_msg()
                step_pose.header.frame_id = "map"

                ratio = j / num_steps
                step_pose.pose.position.x = start_pose.pose.position.x + dx * ratio
                step_pose.pose.position.y = start_pose.pose.position.y + dy * ratio
                step_pose.pose.position.z = 0.0  # Ground level

                # Add slight offset for left/right foot
                if left_foot:
                    step_pose.pose.position.y += self.step_width / 2
                else:
                    step_pose.pose.position.y -= self.step_width / 2

                # Orientation follows the path direction
                step_pose.pose.orientation = start_pose.pose.orientation

                footstep_path.poses.append(step_pose)
                left_foot = not left_foot  # Alternate feet

        return footstep_path
```

## Humanoid-Specific Nav2 Configuration

### Custom Costmap Layers

```yaml
# config/humanoid_costmap.yaml
global_costmap:
  global_costmap:
    ros__parameters:
      update_frequency: 1.0
      publish_frequency: 1.0
      global_frame: map
      robot_base_frame: base_link
      use_maximum: false
      unknown_cost_value: 0
      track_unknown_space: false
      plugins: [
        "static_layer",
        "obstacle_layer",
        "inflation_layer",
        "humanoid_constraints_layer"
      ]
      static_layer:
        plugin: "nav2_costmap_2d::StaticLayer"
        map_topic: "map"
        transform_tolerance: 0.2
        max_publish_frequency: 1.0
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: True
        observation_sources: scan
        scan:
          topic: "/scan"
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 3.0
          raytrace_min_range: 0.0
          obstacle_max_range: 2.5
          obstacle_min_range: 0.0
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.55
      humanoid_constraints_layer:
        plugin: "nav2_costmap_2d::HumanoidConstraintsLayer"
        step_height_tolerance: 0.1
        step_width_tolerance: 0.15
        balance_radius: 0.4

local_costmap:
  local_costmap:
    ros__parameters:
      update_frequency: 5.0
      publish_frequency: 2.0
      global_frame: odom
      robot_base_frame: base_link
      rolling_window: true
      width: 4
      height: 4
      resolution: 0.05
      plugins: [
        "obstacle_layer",
        "voxel_layer",
        "inflation_layer",
        "humanoid_constraints_layer"
      ]
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: True
        observation_sources: scan
        scan:
          topic: "/scan"
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 3.0
          raytrace_min_range: 0.0
          obstacle_max_range: 2.5
          obstacle_min_range: 0.0
      voxel_layer:
        plugin: "nav2_costmap_2d::VoxelLayer"
        enabled: True
        publish_voxel_map: True
        origin_z: 0.0
        z_resolution: 0.2
        z_voxels: 10
        max_obstacle_height: 2.0
        mark_threshold: 0
        observation_sources: pointcloud
        pointcloud:
          topic: "/pointcloud"
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "PointCloud2"
          min_obstacle_height: 0.0
          obstacle_max_range: 2.5
          obstacle_min_range: 0.0
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.3
      humanoid_constraints_layer:
        plugin: "nav2_costmap_2d::HumanoidConstraintsLayer"
        step_height_tolerance: 0.1
        step_width_tolerance: 0.15
        balance_radius: 0.3
```

### Behavior Trees for Humanoid Navigation

```xml
<!-- config/humanoid_navigator_bt.xml -->
<root main_tree_to_execute="MainTree">
  <BehaviorTree ID="MainTree">
    <RecoveryNode number_of_retries="6" name="NavigateRecovery">
      <PipelineSequence name="NavigateWithReplanning">
        <RateController hz="1.0">
          <RecoveryNode number_of_retries="1" name="ComputePathToPose">
            <ComputePathToPose goal="{goal}" path="{path}" planner_id="GridBased"/>
            <RecoveryNode number_of_retries="1">
              <ComputePathThroughPoses goal="{goal}" path="{path}" planner_id="GridBased"/>
            </RecoveryNode>
          </RecoveryNode>
        </RateController>
        <RecoveryNode number_of_retries="2" name="FollowPath">
          <FollowPath path="{path}" controller_id="FollowPath"/>
          <RecoveryNode number_of_retries="1">
            <Spin spin_dist="1.57"/>
          </RecoveryNode>
          <RecoveryNode number_of_retries="1">
            <Backup backup_dist="0.15" backup_speed="0.05"/>
          </RecoveryNode>
        </RecoveryNode>
      </PipelineSequence>
      <ReactiveFallback name="RecoveryFallback">
        <GoalUpdated/>
        <ClearEntireCostmap name="ClearGlobalCostmap-Context" service_name="global_costmap/clear_entirely_global_costmap"/>
        <ClearEntireCostmap name="ClearLocalCostmap-Context" service_name="local_costmap/clear_entirely_local_costmap"/>
        <RecoveryNode number_of_retries="1" name="HumanoidSpin">
          <Spin spin_dist="1.57"/>
        </RecoveryNode>
        <RecoveryNode number_of_retries="1" name="HumanoidBackup">
          <Backup backup_dist="0.15" backup_speed="0.05"/>
        </RecoveryNode>
      </ReactiveFallback>
    </RecoveryNode>
  </BehaviorTree>
</root>
```

### Launch File Configuration

```xml
<!-- launch/humanoid_navigation.launch.xml -->
<launch>
  <!-- Arguments -->
  <arg name="namespace" default=""/>
  <arg name="use_sim_time" default="false"/>
  <arg name="autostart" default="true"/>
  <arg name="params_file" default="$(find-pkg-share nav2_bringup)/params/nav2_params.yaml"/>
  <arg name="default_bt_xml_filename" default="humanoid_navigator_bt.xml"/>
  <arg name="map_subscribe_transient_local" default="false"/>

  <!-- Map Server -->
  <node pkg="nav2_map_server" exec="map_server" name="map_server" output="screen">
    <param name="yaml_filename" value="test_map.yaml"/>
    <param name="topic_name" value="map"/>
    <param name="frame_id" value="map"/>
    <param name="namespace" value="$(var namespace)"/>
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

  <!-- Lifecycle Manager -->
  <node pkg="nav2_lifecycle_manager" exec="lifecycle_manager" name="lifecycle_manager" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="autostart" value="$(var autostart)"/>
    <param name="node_names" value="[map_server, planner_server, controller_server,
                                    recovery_server, bt_navigator, waypoint_follower]"/>
  </node>

  <!-- Planner Server -->
  <node pkg="nav2_planner" exec="planner_server" name="planner_server" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="planner_plugin_types" value="humanoid_planner::HumanoidPlanner"/>
    <param name="planner_plugin_ids" value="HumanoidPlanner"/>
  </node>

  <!-- Controller Server -->
  <node pkg="nav2_controller" exec="controller_server" name="controller_server" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="controller_frequency" value="20.0"/>
    <param name="controller_plugin_types" value="nav2_mppi_controller::MPPICtrl"/>
    <param name="controller_plugin_ids" value="FollowPath"/>
  </node>

  <!-- Behavior Tree Navigator -->
  <node pkg="nav2_bt_navigator" exec="bt_navigator" name="bt_navigator" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="default_bt_xml_filename" value="$(var default_bt_xml_filename)"/>
    <param name="plugin_lib_names" value="humanoid_navigator_bt"/>
  </node>

  <!-- Recovery Server -->
  <node pkg="nav2_recoveries" exec="recoveries_server" name="recoveries_server" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

  <!-- Waypoint Follower -->
  <node pkg="nav2_waypoint_follower" exec="waypoint_follower" name="waypoint_follower" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>
</launch>
```

## Performance Optimization

### Costmap Optimization

```yaml
# config/optimized_costmap.yaml
global_costmap:
  global_costmap:
    ros__parameters:
      update_frequency: 2.0  # Reduced from default for humanoid efficiency
      publish_frequency: 1.0
      resolution: 0.1        # Coarser resolution for humanoid step sizes
      global_frame: map
      robot_base_frame: base_link
      use_maximum: false
      track_unknown_space: false
      plugins: [
        "static_layer",
        "obstacle_layer",
        "inflation_layer"
      ]
      static_layer:
        plugin: "nav2_costmap_2d::StaticLayer"
        map_topic: "map"
        transform_tolerance: 0.2
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: True
        observation_sources: scan
        scan:
          topic: "/scan"
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 5.0  # Extended for humanoid planning
          obstacle_max_range: 4.0
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 2.0   # Reduced for humanoid path following
        inflation_radius: 0.4      # Appropriate for humanoid step size

local_costmap:
  local_costmap:
    ros__parameters:
      update_frequency: 10.0  # Higher frequency for safety
      publish_frequency: 5.0
      resolution: 0.05        # Finer resolution for local planning
      width: 3              # Smaller window for humanoid
      height: 3
      global_frame: odom
      robot_base_frame: base_link
      rolling_window: true
      plugins: [
        "obstacle_layer",
        "inflation_layer"
      ]
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: True
        observation_sources: scan
        scan:
          topic: "/scan"
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 3.0
          obstacle_max_range: 2.5
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.3
```

### Navigation Parameters Optimization

```yaml
# config/humanoid_nav_params.yaml
planner_server:
  ros__parameters:
    expected_planner_frequency: 10.0
    planner_plugins: ["GridBased"]
    GridBased:
      plugin: "humanoid_planner::HumanoidPlanner"
      tolerance: 0.5
      use_astar: false
      allow_unknown: true

controller_server:
  ros__parameters:
    controller_frequency: 20.0
    min_frequency: 5.0
    max_frequency: 20.0
    controller_plugin_ids: ["FollowPath"]
    controller_plugin_types: ["nav2_mppi_controller::MPPICtrl"]
    FollowPath:
      plugin: "nav2_regulated_pure_pursuit_controller::RegulatedPurePursuitController"
      desired_linear_vel: 0.3        # Slower for humanoid stability
      max_linear_vel: 0.5
      min_linear_vel: 0.1
      max_linear_jerk: 0.5          # Reduced for stability
      max_angular_jerk: 0.8
      lookahead_dist: 0.5           # Appropriate for humanoid step size
      min_lookahead_dist: 0.2
      max_lookahead_dist: 0.7
      lookahead_time: 1.0
      rotate_to_heading_angular_vel: 0.5  # Slower rotation
      transform_tolerance: 0.1
      use_velocity_scaled_lookahead_dist: true
      min_approach_linear_velocity: 0.05
      approach_velocity_scaling_dist: 0.5
      use_interpolation: true
      use_spline_smoothing: false

behavior_server:
  ros__parameters:
    costmap_topic: local_costmap/costmap_raw
    footprint_topic: local_costmap/published_footprint
    cycle_frequency: 10.0
    behavior_plugins: ["spin", "backup", "wait"]
    spin:
      plugin: "nav2_behaviors/Spin"
      spin_dist: 1.57
      linear_x_max_vel: 0.3
      linear_y_max_vel: 0.3
      angular_max_vel: 0.5
    backup:
      plugin: "nav2_behaviors/BackUp"
      backup_dist: 0.15
      backup_speed: 0.05
      linear_x_max_vel: 0.3
      linear_y_max_vel: 0.3
      angular_max_vel: 0.5
    wait:
      plugin: "nav2_behaviors/Wait"
      wait_duration: 1.0
```

## Navigation Integration with Isaac Components

### Perception-Nav2 Integration

```python
# Integration between Isaac perception and Nav2
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped
from nav2_msgs.action import NavigateToPose
from sensor_msgs.msg import PointCloud2
from std_msgs.msg import Bool
import numpy as np

class IsaacNav2Integrator(Node):
    def __init__(self):
        super().__init__('isaac_nav2_integrator')

        # Navigation goal publisher
        self.nav_goal_pub = self.create_publisher(PoseStamped, '/goal_pose', 10)

        # Subscribers for Isaac perception outputs
        self.perception_sub = self.create_subscription(
            PointCloud2, '/fused_perception', self.perception_callback, 10)
        self.obstacle_sub = self.create_subscription(
            PointCloud2, '/obstacle_cloud', self.obstacle_callback, 10)

        # Navigation action client
        self.nav_client = rclpy.action.ActionClient(
            self, NavigateToPose, 'navigate_to_pose')

        # Navigation safety monitor
        self.safety_pub = self.create_publisher(Bool, '/navigation_safety', 10)

        # Navigation parameters
        self.safe_distance = 1.0  # meters
        self.avoidance_enabled = True

    def perception_callback(self, msg):
        # Process perception data from Isaac ROS
        obstacles = self.extract_obstacles(msg)

        # Update costmaps based on perception data
        self.update_costmaps(obstacles)

        # Check navigation safety
        is_safe = self.check_navigation_safety(obstacles)
        safety_msg = Bool()
        safety_msg.data = is_safe
        self.safety_pub.publish(safety_msg)

    def obstacle_callback(self, msg):
        # Handle specific obstacle detection
        if self.avoidance_enabled:
            self.trigger_avoidance_behavior(msg)

    def extract_obstacles(self, pointcloud_msg):
        # Extract obstacle information from point cloud
        obstacles = []
        # Process point cloud data to identify obstacles
        # This would use Isaac's perception capabilities
        return obstacles

    def update_costmaps(self, obstacles):
        # Update Nav2 costmaps with obstacle information
        # This could involve calling costmap services
        pass

    def check_navigation_safety(self, obstacles):
        # Check if navigation is safe based on obstacle positions
        for obstacle in obstacles:
            distance = self.calculate_distance_to_robot(obstacle)
            if distance < self.safe_distance:
                return False
        return True

    def trigger_avoidance_behavior(self, obstacle_msg):
        # Trigger navigation avoidance behaviors
        self.get_logger().info("Obstacle detected, triggering avoidance")
        # Could call recovery behaviors or replan path
        pass

    def send_navigation_goal(self, x, y, theta):
        # Send navigation goal to Nav2
        goal_msg = PoseStamped()
        goal_msg.header.frame_id = 'map'
        goal_msg.header.stamp = self.get_clock().now().to_msg()
        goal_msg.pose.position.x = x
        goal_msg.pose.position.y = y
        goal_msg.pose.position.z = 0.0

        # Convert theta to quaternion
        goal_msg.pose.orientation.z = np.sin(theta / 2.0)
        goal_msg.pose.orientation.w = np.cos(theta / 2.0)

        self.nav_goal_pub.publish(goal_msg)
```

## Troubleshooting Common Issues

### Path Planning Issues

If you encounter path planning problems:

1. Check costmap configuration and resolution
2. Verify robot footprint is correctly configured
3. Ensure proper transform frames exist
4. Validate map quality and resolution

### Navigation Instability

For navigation instability:

1. Adjust controller parameters for humanoid dynamics
2. Check if velocity limits are appropriate
3. Verify sensor data quality and frequency
4. Ensure proper timing and synchronization

### Footstep Planning Problems

For footstep planning issues:

1. Validate step size constraints
2. Check terrain traversability
3. Ensure proper Z-level planning
4. Verify balance constraints

## Hands-on Tutorial: Implementing Humanoid Navigation

Let's implement a complete humanoid navigation system:

### Step 1: Set up the Navigation System

```bash
# Create workspace
mkdir -p ~/humanoid_nav_ws/src
cd ~/humanoid_nav_ws

# Source ROS 2
source /opt/ros/humble/setup.bash

# Build workspace (if you have custom packages)
colcon build
source install/setup.bash
```

### Step 2: Create Parameter Files

```yaml
# config/humanoid_nav_params.yaml
bt_navigator:
  ros__parameters:
    use_sim_time: false
    global_frame: map
    robot_base_frame: base_link
    odom_topic: /odom
    default_bt_xml_filename: "humanoid_navigator_bt.xml"
    plugin_lib_names:
    - nav2_compute_path_to_pose_action_bt_node
    - nav2_follow_path_action_bt_node
    - nav2_back_up_action_bt_node
    - nav2_spin_action_bt_node
    - nav2_wait_action_bt_node
    - nav2_clear_costmap_service_bt_node
    - nav2_is_stuck_condition_bt_node
    - nav2_goal_reached_condition_bt_node
    - nav2_goal_updated_condition_bt_node
    - nav2_initial_pose_received_condition_bt_node
    - nav2_reinitialize_global_localization_service_bt_node
    - nav2_rate_controller_bt_node
    - nav2_distance_controller_bt_node
    - nav2_speed_controller_bt_node
    - nav2_truncate_path_action_bt_node
    - nav2_goal_updater_node_bt_node
    - nav2_recovery_node_bt_node
    - nav2_pipeline_sequence_bt_node
    - nav2_round_robin_node_bt_node
    - nav2_transform_available_condition_bt_node
    - nav2_time_expired_condition_bt_node
    - nav2_path_expiring_timer_condition
    - nav2_distance_traveled_condition_bt_node
    - nav2_single_trigger_bt_node
    - nav2_is_battery_low_condition_bt_node
    - nav2_navigate_through_poses_action_bt_node
    - nav2_navigate_to_pose_action_bt_node
    - nav2_remove_passed_goals_action_bt_node
    - nav2_planner_selector_bt_node
    - nav2_controller_selector_bt_node
    - nav2_goal_checker_selector_bt_node
    - nav2_controller_cancel_bt_node
    - nav2_path_longer_on_approach_bt_node
    - nav2_wait_cancel_bt_node
    - nav2_spin_cancel_bt_node
    - nav2_back_up_cancel_bt_node
    - nav2_assisted_teleop_cancel_bt_node
    - nav2_follow_path_cancel_bt_node
    - nav2_is_battery_charging_condition_bt_node
```

### Step 3: Launch Navigation

```bash
# Launch the humanoid navigation system
ros2 launch nav2_bringup navigation_launch.py \
  params_file:=/path/to/humanoid_nav_params.yaml \
  use_sim_time:=false
```

### Step 4: Send Navigation Goals

```bash
# In another terminal, send a navigation goal
ros2 run nav2_test_utils simple_navigation_tester
```

### Step 5: Monitor and Debug

```bash
# Monitor navigation topics
ros2 topic echo /local_costmap/costmap
ros2 topic echo /global_costmap/costmap
ros2 topic echo /plan

# Visualize in RViz
ros2 run rviz2 rviz2 -d /opt/ros/humble/share/nav2_bringup/rviz/nav2_default_view.rviz
```

This tutorial demonstrates the complete pipeline for implementing humanoid navigation using Nav2, from configuration to deployment with proper safety considerations.