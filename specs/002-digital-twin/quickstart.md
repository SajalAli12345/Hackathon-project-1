# Quickstart Guide: Module 2 – The Digital Twin (Gazebo & Unity)

**Created**: 2025-12-17
**Feature**: Module 2 – The Digital Twin (Gazebo & Unity)

## Prerequisites

Before starting Module 2, ensure you have:

### System Requirements
- **Operating System**: Ubuntu 22.04 LTS or Windows 10/11
- **RAM**: Minimum 8GB (16GB recommended)
- **Storage**: 10GB free space
- **Graphics**: OpenGL 3.3 compatible GPU (dedicated GPU recommended)

### Software Requirements
- **ROS 2 Humble Hawksbill** (installed from Module 1)
- **Gazebo 11** (Classic version)
- **Unity Hub** with Unity 2022.3.22f1 LTS
- **Git** for version control
- **Docker** (optional, for containerized environments)

## Environment Setup

### 1. Install Gazebo 11
```bash
sudo apt update
sudo apt install gazebo11 libgazebo11-dev
```

### 2. Install Unity
1. Download Unity Hub from unity3d.com
2. Install Unity 2022.3.22f1 LTS through Unity Hub
3. Install additional modules: Linux Build Support (if needed)

### 3. Verify Installation
```bash
gazebo --version
# Should show Gazebo 11.x

# For Unity, create a test project to verify installation
```

## Module Structure Overview

Module 2 consists of three interconnected chapters:

1. **Physics Simulation with Gazebo** (Foundation)
   - Gravity and collision setup
   - Environment modeling
   - Humanoid robot physics

2. **High-Fidelity Interaction with Unity** (Visualization)
   - Rendering techniques
   - Human-robot interaction
   - Visual quality optimization

3. **Simulated Sensors** (Perception)
   - LiDAR simulation
   - Depth camera simulation
   - IMU simulation

## Getting Started

### Step 1: Set Up Workspace
```bash
# Navigate to your robotics workspace
cd ~/ros2_ws/src

# Create module directory
mkdir -p digital_twin_module
cd digital_twin_module
```

### Step 2: Create Basic Humanoid Model
```bash
# Create URDF for basic humanoid
mkdir -p models/humanoid
touch models/humanoid/humanoid.urdf
```

### Step 3: Test Gazebo Environment
```bash
# Launch basic Gazebo world
gazebo --verbose worlds/empty.world
```

### Step 4: Create Unity Scene
1. Open Unity Hub
2. Create new 3D project named "DigitalTwin"
3. Import required packages via Package Manager

## First Tutorial: Basic Physics Simulation

### Objective
Create a simple humanoid model in Gazebo with basic physics properties.

### Steps
1. Create a URDF model of a simple humanoid
2. Configure gravity parameters
3. Set up collision properties
4. Launch in Gazebo environment
5. Verify realistic movement and interactions

### Expected Outcome
A humanoid model that responds to gravity and collisions realistically in the Gazebo environment.

## Performance Targets

- **Simulation Frame Rate**: Minimum 30 FPS for basic scenes
- **Load Time**: Under 2 seconds for basic environments
- **Model Complexity**: Support for humanoid models with up to 20 joints

## Troubleshooting Common Issues

### Gazebo Not Launching
- Check graphics drivers and OpenGL support
- Verify Gazebo installation with `dpkg -l | grep gazebo`
- Try running with `gazebo --verbose` for detailed error messages

### Unity Installation Issues
- Ensure .NET Framework is installed (Windows)
- Check system requirements meet Unity's minimum specifications
- Verify sufficient disk space for Unity installation

### Performance Problems
- Reduce model complexity for initial tutorials
- Close unnecessary applications to free system resources
- Adjust Unity quality settings for better performance

## Next Steps

1. Complete the detailed chapter on Gazebo physics simulation
2. Move to Unity interaction and rendering
3. Integrate simulated sensors
4. Combine all components for complete digital twin experience