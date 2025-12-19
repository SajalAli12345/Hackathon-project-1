---
sidebar_position: 7
title: 'Model Import Procedures from Gazebo to Unity'
---

# Model Import Procedures from Gazebo to Unity

## Overview

This section provides comprehensive procedures for importing robot and environment models from Gazebo to Unity. You'll learn how to convert URDF models to Unity-compatible formats and maintain consistency between physics and visual representations.

## Learning Objectives

By the end of this section, you will be able to:

- Convert Gazebo models to Unity-compatible formats
- Maintain visual and physical accuracy during import
- Configure materials and textures for Unity
- Troubleshoot common import issues
- Optimize models for real-time performance

## Model Format Overview

### Gazebo Model Structure

Gazebo models typically follow this structure:
```
model_name/
├── model.config      # Model metadata and configuration
├── meshes/           # 3D mesh files (.dae, .stl, .obj, .dae)
│   ├── link1.dae
│   ├── link2.dae
│   └── ...
├── materials/
│   ├── scripts/      # Material scripts
│   └── textures/     # Texture files
└── worlds/           # World files using this model
```

### URDF Structure for Robotics

Robot models are typically defined in URDF (Unified Robot Description Format):
```xml
<robot name="robot_name">
  <link name="base_link">
    <visual>
      <geometry>
        <mesh filename="package://robot_name/meshes/base_link.dae"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <mesh filename="package://robot_name/meshes/base_link_collision.stl"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.01" .../>
    </inertial>
  </link>
  <joint name="joint1" type="revolute">
    <parent link="base_link"/>
    <child link="link1"/>
    <origin xyz="0 0 0.1" rpy="0 0 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>
</robot>
```

## Preparing Models for Unity Import

### Mesh Optimization for Unity

Before importing models from Gazebo to Unity, optimize them for real-time performance:

1. **Reduce Polygon Count**: Simplify complex meshes while maintaining visual fidelity
2. **Combine Static Meshes**: Merge static parts that don't move independently
3. **UV Mapping**: Ensure proper texture coordinates are available
4. **Scale Consistency**: Maintain consistent units (meters for robotics applications)

### Recommended Export Formats

Unity supports several formats for importing 3D models:

- **FBX** (Recommended): Best format with full feature support
- **OBJ**: Good for simple geometry and basic materials
- **DAE** (Collada): Good for complex assemblies and animations
- **STL**: For basic geometry (no materials)

## Step-by-Step Import Procedures

### Method 1: Direct Mesh Import

For simple static models:

1. **Export from Gazebo Environment**:
   - Locate the mesh files in your Gazebo model directory
   - Meshes are typically in DAE, OBJ, or STL formats
   - Ensure textures and materials are properly referenced

2. **Prepare for Unity**:
   ```bash
   # Example: Convert DAE to FBX using Blender's command line (if needed)
   # blender --background --python convert_script.py -- input.dae output.fbx
   ```

3. **Import into Unity**:
   - Create a new folder in your Unity project's Assets directory
   - Copy the mesh files to this folder
   - Unity will automatically import and process the models

4. **Configure Import Settings**:
   - Select the imported model in Project window
   - In Inspector, adjust the following:
     - Scale Factor: Usually 1 for meter-based models
     - Mesh Compression: Medium (or None for accuracy)
     - Read/Write enabled: Check if you need runtime mesh manipulation
     - Optimize Mesh: Enable for better performance

### Method 2: URDF to Unity Pipeline

For complete robot models with kinematic structure:

1. **Extract Mesh Information**:
   - Parse the URDF file to identify all links and their associated meshes
   - Note the joint types, limits, and transformations

2. **Prepare Materials and Textures**:
   - Collect all material definitions from the URDF
   - Extract texture files from the materials directory
   - Convert material definitions to Unity-compatible formats

3. **Import Individual Components**:
   - Import each link's visual mesh separately
   - Set up materials and textures appropriately
   - Maintain original scale and proportions

4. **Recreate Kinematic Structure**:
   - Create GameObject hierarchy matching the URDF structure
   - Position each link according to URDF transformations
   - Add appropriate colliders for physics interaction

### Method 3: Using URDF Importer Tools

Unity has several tools for importing URDF models:

#### Option A: Unity Robotics Package

Unity's official robotics package includes URDF import capabilities:

1. **Install Unity Robotics Package**:
   - Open Unity Package Manager (Window > Package Manager)
   - Install "ROS# (ROS Bridge Client)" or similar robotics packages
   - Follow installation instructions

2. **Import URDF**:
   - Use the URDF Importer tool from the package
   - Point to your URDF file
   - The tool will automatically import meshes, materials, and joint structure

#### Option B: Third-Party URDF Importers

Several community tools can help with URDF import:

1. **URDF Importer for Unity** (Asset Store):
   - Search for "URDF Importer" in Unity Asset Store
   - Install the package
   - Use the import wizard to convert URDF to Unity format

2. **Manual Conversion Process**:
   - Use Python scripts to parse URDF and generate Unity import scripts
   - Example using Python and ROS libraries:
   ```python
   # This would be run outside Unity to process URDF
   import xml.etree.ElementTree as ET
   import os

   def parse_urdf(urdf_path):
       tree = ET.parse(urdf_path)
       root = tree.getroot()

       # Extract link information
       for link in root.findall('link'):
           name = link.get('name')
           visual = link.find('visual')
           if visual is not None:
               geometry = visual.find('geometry')
               if geometry is not None:
                   mesh = geometry.find('mesh')
                   if mesh is not None:
                       filename = mesh.get('filename')
                       print(f"Link {name}: {filename}")
   ```

## Practical Example: Importing a Simple Robot

### Step 1: Prepare the Robot Model

Let's say we have a simple wheeled robot defined in URDF:

```xml
<robot name="simple_robot">
  <link name="base_link">
    <visual>
      <geometry>
        <mesh filename="package://simple_robot/meshes/base.dae"/>
      </geometry>
      <material name="black">
        <color rgba="0.2 0.2 0.2 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.5 0.3 0.2"/>
      </geometry>
    </collision>
  </link>

  <link name="wheel_left">
    <visual>
      <geometry>
        <mesh filename="package://simple_robot/meshes/wheel.dae"/>
      </geometry>
    </visual>
  </link>

  <joint name="left_wheel_joint" type="continuous">
    <parent link="base_link"/>
    <child link="wheel_left"/>
    <origin xyz="0.15 0.2 0" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
  </joint>
</robot>
```

### Step 2: Import Process

1. **Copy Mesh Files**:
   - Copy `base.dae` and `wheel.dae` from your Gazebo models directory
   - Place them in `Assets/Models/Robot/` in your Unity project

2. **Import Meshes into Unity**:
   - The meshes will appear in the Project window
   - Select each mesh and adjust import settings:
     - Scale Factor: 1 (for meter units)
     - Mesh Compression: Medium
     - Read/Write enabled: False (unless needed)

3. **Create the Robot Hierarchy**:
   ```csharp
   using UnityEngine;

   public class RobotSetup : MonoBehaviour
   {
       public GameObject baseLink;
       public GameObject leftWheel;
       public GameObject rightWheel; // Create similar for right wheel

       [Header("Joint Configuration")]
       public Transform leftWheelJoint;
       public Transform rightWheelJoint;

       [Header("Physics Configuration")]
       public float wheelRadius = 0.05f;
       public float wheelDistance = 0.4f;

       void Start()
       {
           SetupRobotStructure();
       }

       void SetupRobotStructure()
       {
           // Position the wheels relative to the base
           if (leftWheel != null && leftWheelJoint != null)
           {
               leftWheel.transform.SetParent(leftWheelJoint);
               leftWheel.transform.localPosition = Vector3.zero;
               leftWheel.transform.localRotation = Quaternion.identity;
           }

           // Add colliders for physics simulation
           AddPhysicsComponents();
       }

       void AddPhysicsComponents()
       {
           // Add collider to base
           if (baseLink != null)
           {
               var collider = baseLink.AddComponent<BoxCollider>();
               collider.size = new Vector3(0.5f, 0.3f, 0.2f);
           }

           // Add colliders to wheels
           if (leftWheel != null)
           {
               var wheelCollider = leftWheel.AddComponent<CapsuleCollider>();
               wheelCollider.radius = wheelRadius;
               wheelCollider.height = 0.05f;
           }
       }
   }
   ```

### Step 3: Configure Materials

1. **Create Unity Materials**:
   - Create new materials in Unity to match Gazebo materials
   - Set colors, textures, and shader properties

2. **Apply Materials**:
   - Drag and drop materials onto imported models
   - Or assign programmatically using scripts

## Maintaining Consistency Between Gazebo and Unity

### Scale Consistency

Ensure consistent scaling between both environments:

```csharp
using UnityEngine;

public class ScaleConsistency : MonoBehaviour
{
    [Header("Scale Settings")]
    public float gazeboToUnityScale = 1.0f; // Usually 1 for meter units
    public bool applyScaleOnImport = true;

    [Header("Gazebo Coordinate System")]
    public bool convertFromGazeboCoordinate = true;

    void Start()
    {
        ApplyConsistencyTransforms();
    }

    void ApplyConsistencyTransforms()
    {
        if (applyScaleOnImport)
        {
            transform.localScale *= gazeboToUnityScale;
        }

        if (convertFromGazeboCoordinate)
        {
            // Gazebo: X-forward, Y-left, Z-up
            // Unity: X-right, Y-up, Z-forward
            // Convert coordinate system if needed
            ConvertCoordinateSystem();
        }
    }

    void ConvertCoordinateSystem()
    {
        // Store current position and rotation
        Vector3 originalPosition = transform.position;
        Quaternion originalRotation = transform.rotation;

        // Apply coordinate conversion
        // This is a simplified example - actual conversion depends on specific needs
        transform.Rotate(0, 90, 0); // Rotate to align axes if needed
    }
}
```

### Visual Consistency

Maintain visual consistency between environments:

```csharp
using UnityEngine;

public class VisualConsistency : MonoBehaviour
{
    [Header("Material Mapping")]
    public Material[] gazeboMaterials;
    public Material[] unityMaterials;

    [Header("Lighting Settings")]
    public float gazeboLightIntensity = 1.0f;
    public float unityLightIntensity = 1.0f;

    void Start()
    {
        ApplyVisualConsistency();
    }

    void ApplyVisualConsistency()
    {
        // Replace materials to match Gazebo appearance
        Renderer[] renderers = GetComponentsInChildren<Renderer>();

        foreach (Renderer renderer in renderers)
        {
            Material[] materials = renderer.materials;

            for (int i = 0; i < materials.Length; i++)
            {
                // Map Gazebo materials to Unity equivalents
                materials[i] = FindMatchingUnityMaterial(materials[i]);
            }

            renderer.materials = materials;
        }
    }

    Material FindMatchingUnityMaterial(Material gazeboMaterial)
    {
        // Implement logic to match materials
        // This could be based on color, name, or other properties
        return gazeboMaterial; // Placeholder
    }
}
```

## Optimization for Performance

### Mesh Optimization Techniques

```csharp
using UnityEngine;

public class MeshOptimizer : MonoBehaviour
{
    [Header("Optimization Settings")]
    public bool optimizeOnImport = true;
    public int maxTriangleCount = 10000;
    public bool combineStaticMeshes = true;

    void Start()
    {
        if (optimizeOnImport)
        {
            OptimizeMeshes();
        }
    }

    void OptimizeMeshes()
    {
        if (combineStaticMeshes)
        {
            CombineMeshes();
        }
        else
        {
            SimplifyMeshes();
        }
    }

    void CombineMeshes()
    {
        // Combine static meshes to reduce draw calls
        MeshFilter[] meshFilters = GetComponentsInChildren<MeshFilter>();
        CombineInstance[] combine = new CombineInstance[meshFilters.Length];

        int i = 0;
        while (i < meshFilters.Length)
        {
            combine[i].mesh = meshFilters[i].sharedMesh;
            combine[i].transform = meshFilters[i].transform.localToWorldMatrix;
            meshFilters[i].gameObject.SetActive(false);
            i++;
        }

        MeshFilter combinedMeshFilter = gameObject.AddComponent<MeshFilter>();
        combinedMeshFilter.mesh = new Mesh();
        combinedMeshFilter.mesh.CombineMeshes(combine);

        // Enable the combined mesh
        combinedMeshFilter.gameObject.SetActive(true);
    }

    void SimplifyMeshes()
    {
        // In a real implementation, you would use mesh simplification algorithms
        // This is a conceptual example
        Debug.Log("Mesh simplification would occur here");
    }
}
```

## Troubleshooting Common Issues

### Model Import Problems

#### Issue: Models appear too large or small
**Solution**: Check scale settings in import configuration. Robotics models typically use meters as units, so scale factor should usually be 1.

#### Issue: Textures not loading correctly
**Solution**:
1. Ensure texture files are in the same folder or subfolders of the model
2. Check that texture paths in materials are relative
3. Verify texture import settings (non-readable, appropriate compression)

#### Issue: Materials appear wrong color
**Solution**:
1. Check if Gazebo uses different color spaces
2. Verify gamma correction settings
3. Ensure materials use appropriate shaders for Unity

### Performance Issues

#### Issue: Low frame rate with complex models
**Solution**:
1. Reduce polygon count of imported models
2. Use Level of Detail (LOD) systems
3. Combine static meshes to reduce draw calls
4. Use occlusion culling for large environments

#### Issue: Memory usage too high
**Solution**:
1. Compress textures appropriately
2. Use texture atlasing
3. Implement object pooling for frequently instantiated objects
4. Use asset bundles for large models

## Best Practices

### For Robotics Applications

1. **Maintain Physical Accuracy**: Keep collision meshes as accurate as possible for physics simulation
2. **Preserve Joint Structure**: Maintain the kinematic chain from URDF when importing
3. **Use Consistent Units**: Always use meters for distance measurements
4. **Validate Before Import**: Test models in Gazebo before importing to Unity

### For Real-time Performance

1. **Optimize Early**: Apply optimization techniques during import, not after
2. **Use Appropriate LODs**: Implement Level of Detail for complex robot models
3. **Batch Similar Objects**: Combine similar static meshes to reduce draw calls
4. **Profile Regularly**: Monitor performance metrics during development

## Hands-On Exercise: Model Import

### Step 1: Prepare a Simple Robot Model

1. Create or locate a simple robot model in your Gazebo installation
2. Identify the mesh files and material definitions
3. Note the URDF structure and joint definitions

### Step 2: Import to Unity

1. Copy the mesh files to your Unity project
2. Import with appropriate settings for robotics applications
3. Configure materials to match the Gazebo appearance

### Step 3: Verify Consistency

1. Check that the imported model maintains proper scale
2. Verify that materials and textures appear correctly
3. Test that the model hierarchy matches the URDF structure

### Step 4: Optimize for Performance

1. Apply optimization techniques for real-time rendering
2. Test performance on target hardware
3. Adjust settings to maintain 30+ FPS

## Assessment

After completing this section, you should be able to:
1. Convert Gazebo models to Unity-compatible formats
2. Maintain visual and physical accuracy during import
3. Configure materials and textures for Unity
4. Optimize models for real-time performance
5. Troubleshoot common import issues

## Troubleshooting Common Issues

### Import Failures
- Verify file format compatibility
- Check file paths and permissions
- Ensure all dependencies are available

### Scale Problems
- Verify unit consistency between systems
- Check import scale settings
- Validate coordinate system alignment

### Material Issues
- Ensure texture files are properly located
- Check material import settings
- Verify shader compatibility

## Next Steps

Continue to learn about Unity-specific troubleshooting techniques to ensure your imported models work correctly in the digital twin environment.