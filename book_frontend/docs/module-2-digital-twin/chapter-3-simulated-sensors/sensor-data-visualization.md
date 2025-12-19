---
sidebar_position: 6
title: 'Sensor Data Visualization Techniques'
---

# Sensor Data Visualization Techniques

## Overview

This section covers advanced techniques for visualizing sensor data in Unity for digital twin applications. You'll learn how to create intuitive visual representations of LiDAR, depth camera, and IMU data that help users understand robot perception and environmental awareness.

## Learning Objectives

By the end of this section, you will be able to:

- Create real-time visualizations for different sensor types
- Implement efficient rendering techniques for large datasets
- Design intuitive visual indicators for sensor status
- Optimize visualization performance for real-time applications
- Troubleshoot common visualization issues

## LiDAR Data Visualization

### Point Cloud Rendering

Create efficient point cloud visualizations for LiDAR data:

```csharp
using UnityEngine;
using System.Collections.Generic;

[RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
public class PointCloudVisualizer : MonoBehaviour
{
    [Header("Point Cloud Settings")]
    public float pointSize = 0.05f;
    public Color pointColor = Color.red;
    public int maxPoints = 50000;
    public bool useComputeShader = false; // For advanced GPU-based rendering

    [Header("Performance Settings")]
    public bool enableLOD = true;
    public float lodDistance = 10f;
    public int pointsPerLOD = 1000;

    private Mesh pointMesh;
    private List<Vector3> points;
    private Color[] pointColors;
    private int pointCount;

    void Start()
    {
        InitializePointCloud();
    }

    void InitializePointCloud()
    {
        points = new List<Vector3>();
        pointColors = new Color[maxPoints];

        // Create a simple point mesh
        CreatePointMesh();

        // Initialize with default material
        if (GetComponent<Renderer>() != null && GetComponent<Renderer>().material == null)
        {
            GetComponent<Renderer>().material = new Material(Shader.Find("Sprites/Default"));
        }
    }

    void CreatePointMesh()
    {
        pointMesh = new Mesh();

        // For point clouds, we'll use a custom approach
        // since Unity doesn't have native point rendering
        Vector3[] vertices = new Vector3[1];
        int[] triangles = new int[3];

        vertices[0] = Vector3.zero;
        triangles[0] = triangles[1] = triangles[2] = 0;

        pointMesh.vertices = vertices;
        pointMesh.triangles = new int[0]; // No triangles for point representation
    }

    public void UpdatePointCloud(List<Vector3> newPoints, Color color)
    {
        points.Clear();
        points.AddRange(newPoints);
        pointCount = Mathf.Min(newPoints.Count, maxPoints);

        // Update colors
        for (int i = 0; i < pointCount; i++)
        {
            pointColors[i] = color;
        }

        // Render points using multiple small meshes or other technique
        RenderPoints();
    }

    void RenderPoints()
    {
        // For efficient rendering of many points, we'll use multiple small GameObjects
        // In a real implementation, consider using Graphics.DrawMeshInstanced or compute shaders

        // This is a simplified approach - for large point clouds, use more efficient methods
        ClearPreviousPoints();
        CreateVisualPoints();
    }

    void ClearPreviousPoints()
    {
        // Remove previous point representations
        foreach (Transform child in transform)
        {
            DestroyImmediate(child.gameObject);
        }
    }

    void CreateVisualPoints()
    {
        int displayCount = enableLOD ? Mathf.Min(pointCount, pointsPerLOD) : pointCount;

        for (int i = 0; i < displayCount; i += Mathf.Max(1, pointCount / pointsPerLOD))
        {
            GameObject pointGO = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            pointGO.transform.SetParent(transform);
            pointGO.transform.position = points[i];
            pointGO.transform.localScale = Vector3.one * pointSize;

            // Remove collider for performance
            DestroyImmediate(pointGO.GetComponent<Collider>());

            // Apply color
            Renderer pointRenderer = pointGO.GetComponent<Renderer>();
            if (pointRenderer != null)
            {
                Material pointMaterial = new Material(Shader.Find("Unlit/Color"));
                pointMaterial.color = pointColors[i];
                pointRenderer.material = pointMaterial;
            }
        }
    }

    public void ClearPointCloud()
    {
        points.Clear();
        pointCount = 0;
        ClearPreviousPoints();
    }

    public int GetPointCount()
    {
        return pointCount;
    }
}
```

### LiDAR Scan Visualization

Create a more efficient visualization for 2D LiDAR scans:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class LidarScanVisualizer : MonoBehaviour
{
    [Header("Scan Visualization")]
    public float maxRange = 30f;
    public Color rayColor = Color.red;
    public float rayWidth = 0.02f;
    public int maxRays = 1080; // Typical for 2D LiDAR

    [Header("Performance")]
    public bool useLineRenderer = true;
    public int updateRate = 30; // Updates per second

    private LineRenderer lineRenderer;
    private float[] ranges;
    private float[] angles;
    private int rayCount;
    private float lastUpdateTime;

    void Start()
    {
        InitializeScanVisualizer();
    }

    void InitializeScanVisualizer()
    {
        ranges = new float[maxRays];
        angles = new float[maxRays];

        if (useLineRenderer)
        {
            lineRenderer = gameObject.AddComponent<LineRenderer>();
            lineRenderer.material = new Material(Shader.Find("Sprites/Default"));
            lineRenderer.startWidth = rayWidth;
            lineRenderer.endWidth = rayWidth;
            lineRenderer.startColor = rayColor;
            lineRenderer.endColor = rayColor;
            lineRenderer.positionCount = 0; // Will be set when updating
        }
    }

    void Update()
    {
        if (Time.time - lastUpdateTime > 1f / updateRate)
        {
            UpdateVisualization();
            lastUpdateTime = Time.time;
        }
    }

    public void UpdateScanData(List<float> newRanges, float startAngle, float angleIncrement)
    {
        rayCount = Mathf.Min(newRanges.Count, maxRays);

        for (int i = 0; i < rayCount; i++)
        {
            ranges[i] = newRanges[i];
            angles[i] = startAngle + i * angleIncrement;
        }
    }

    void UpdateVisualization()
    {
        if (useLineRenderer && lineRenderer != null)
        {
            // Create line segments from origin to each valid range point
            List<Vector3> linePoints = new List<Vector3>();

            for (int i = 0; i < rayCount; i++)
            {
                if (ranges[i] > 0 && ranges[i] < maxRange)
                {
                    float x = ranges[i] * Mathf.Cos(angles[i]);
                    float z = ranges[i] * Mathf.Sin(angles[i]);
                    float y = 0f; // 2D scan

                    Vector3 worldPoint = transform.TransformPoint(new Vector3(x, y, z));
                    linePoints.Add(worldPoint);
                }
            }

            lineRenderer.positionCount = linePoints.Count;
            lineRenderer.SetPositions(linePoints.ToArray());
        }
        else
        {
            // Alternative visualization method without LineRenderer
            DrawRays();
        }
    }

    void DrawRays()
    {
        // For debugging or when LineRenderer isn't available
        for (int i = 0; i < rayCount; i++)
        {
            if (ranges[i] > 0 && ranges[i] < maxRange)
            {
                float x = ranges[i] * Mathf.Cos(angles[i]);
                float z = ranges[i] * Mathf.Sin(angles[i]);

                Vector3 start = transform.position;
                Vector3 end = transform.TransformPoint(new Vector3(x, 0, z));

                Debug.DrawRay(start, end - start, rayColor, 0.1f);
            }
        }
    }

    public void SetMaxRange(float newMaxRange)
    {
        maxRange = newMaxRange;
    }

    public void SetRayColor(Color newColor)
    {
        rayColor = newColor;
        if (lineRenderer != null)
        {
            lineRenderer.startColor = newColor;
            lineRenderer.endColor = newColor;
        }
    }
}
```

## Depth Camera Visualization

### Depth Image Processing and Visualization

Process and visualize depth camera data effectively:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class DepthCameraVisualizer : MonoBehaviour
{
    [Header("Depth Visualization")]
    public float minDepth = 0.1f;
    public float maxDepth = 10f;
    public Color nearColor = Color.red;
    public Color farColor = Color.blue;
    public bool showPointCloud = true;
    public bool showDepthImage = false;

    [Header("Point Cloud Settings")]
    public float pointSize = 0.02f;
    public int pointReductionFactor = 4; // Only show every 4th pixel

    [Header("Performance")]
    public int maxPoints = 5000;
    public bool enableDynamicReduction = true;

    private float[,] depthData;
    private int imageWidth = 640;
    private int imageHeight = 480;
    private float horizontalFocalLength;
    private float verticalFocalLength;
    private float centerX;
    private float centerY;

    private List<GameObject> pointCloudObjects;
    private GameObject pointCloudParent;

    void Start()
    {
        InitializeDepthVisualizer();
    }

    void InitializeDepthVisualizer()
    {
        depthData = new float[imageWidth, imageHeight];
        pointCloudObjects = new List<GameObject>();

        pointCloudParent = new GameObject("DepthPointCloud");
        pointCloudParent.transform.SetParent(transform);

        // Calculate camera parameters
        CalculateCameraParameters();
    }

    void CalculateCameraParameters()
    {
        // Typical values for 60-degree horizontal FOV at 640x480 resolution
        horizontalFocalLength = (imageWidth / 2) / Mathf.Tan(Mathf.Deg2Rad * 60f / 2);
        verticalFocalLength = (imageHeight / 2) / Mathf.Tan(Mathf.Deg2Rad * 45f / 2); // 45-degree vertical FOV
        centerX = imageWidth / 2.0f;
        centerY = imageHeight / 2.0f;
    }

    public void UpdateDepthData(float[,] newDepthData, int width, int height)
    {
        imageWidth = width;
        imageHeight = height;

        // Resize array if needed
        if (depthData.GetLength(0) != width || depthData.GetLength(1) != height)
        {
            depthData = new float[width, height];
        }

        // Copy new data
        for (int x = 0; x < width; x++)
        {
            for (int y = 0; y < height; y++)
            {
                depthData[x, y] = newDepthData[x, y];
            }
        }

        // Update visualization
        if (showPointCloud)
        {
            UpdatePointCloudVisualization();
        }
    }

    void UpdatePointCloudVisualization()
    {
        // Clear previous points
        ClearPointCloud();

        // Create new points based on depth data
        int pointCount = 0;
        int step = enableDynamicReduction ?
                  Mathf.Max(pointReductionFactor, (imageWidth * imageHeight) / maxPoints) :
                  pointReductionFactor;

        for (int x = 0; x < imageWidth; x += step)
        {
            for (int y = 0; y < imageHeight; y += step)
            {
                float depth = depthData[x, y];

                if (depth >= minDepth && depth <= maxDepth && !float.IsNaN(depth) && !float.IsInfinity(depth))
                {
                    // Convert pixel coordinates to 3D world coordinates
                    float worldX = (x - centerX) * depth / horizontalFocalLength;
                    float worldY = (y - centerY) * depth / verticalFocalLength;
                    float worldZ = depth;

                    Vector3 worldPoint = transform.TransformPoint(new Vector3(worldX, -worldY, worldZ));

                    // Color based on depth
                    float depthRatio = Mathf.InverseLerp(minDepth, maxDepth, depth);
                    Color pointColor = Color.Lerp(nearColor, farColor, depthRatio);

                    CreatePoint(worldPoint, pointColor);

                    pointCount++;
                    if (pointCount >= maxPoints)
                        return; // Don't exceed max points
                }
            }
        }
    }

    void CreatePoint(Vector3 position, Color color)
    {
        GameObject pointGO = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        pointGO.transform.SetParent(pointCloudParent.transform);
        pointGO.transform.position = position;
        pointGO.transform.localScale = Vector3.one * pointSize;

        // Remove collider for performance
        DestroyImmediate(pointGO.GetComponent<Collider>());

        // Apply color
        Renderer renderer = pointGO.GetComponent<Renderer>();
        if (renderer != null)
        {
            Material material = new Material(Shader.Find("Unlit/Color"));
            material.color = color;
            renderer.material = material;
        }

        pointCloudObjects.Add(pointGO);
    }

    void ClearPointCloud()
    {
        foreach (GameObject point in pointCloudObjects)
        {
            if (point != null)
                DestroyImmediate(point);
        }
        pointCloudObjects.Clear();
    }

    public void SetDepthRange(float min, float max)
    {
        minDepth = min;
        maxDepth = max;
    }

    public void SetColors(Color near, Color far)
    {
        nearColor = near;
        farColor = far;
    }

    public int GetPointCount()
    {
        return pointCloudObjects.Count;
    }
}
```

## IMU Visualization

### Orientation and Motion Visualization

Visualize IMU data including orientation, acceleration, and angular velocity:

```csharp
using UnityEngine;

public class IMUVisualizer : MonoBehaviour
{
    [Header("Orientation Visualization")]
    public GameObject orientationIndicator; // 3-axis indicator (RGB for XYZ)
    public float indicatorScale = 0.1f;
    public bool showOrientation = true;

    [Header("Acceleration Visualization")]
    public GameObject accelerationVector;
    public float accelerationScale = 0.01f;
    public Color accelerationColor = Color.yellow;
    public bool showAcceleration = true;

    [Header("Angular Velocity Visualization")]
    public GameObject angularVelocityIndicator;
    public float angularVelocityScale = 0.1f;
    public Color angularVelocityColor = Color.cyan;
    public bool showAngularVelocity = true;

    [Header("Combined Visualization")]
    public bool showAllVisualizations = true;

    // Current IMU data
    private Vector3 linearAcceleration;
    private Vector3 angularVelocity;
    private Quaternion orientation;

    void Start()
    {
        InitializeIMUVisualizer();
    }

    void InitializeIMUVisualizer()
    {
        CreateOrientationIndicator();
        CreateAccelerationIndicator();
        CreateAngularVelocityIndicator();
    }

    void CreateOrientationIndicator()
    {
        if (orientationIndicator == null)
        {
            orientationIndicator = new GameObject("IMU_Orientation");
            orientationIndicator.transform.SetParent(transform);

            // Create 3-axis indicator (X=Red, Y=Green, Z=Blue)
            CreateAxisIndicator(Vector3.right, Color.red, "X");
            CreateAxisIndicator(Vector3.up, Color.green, "Y");
            CreateAxisIndicator(Vector3.forward, Color.blue, "Z");
        }
    }

    GameObject CreateAxisIndicator(Vector3 direction, Color color, string name)
    {
        GameObject axis = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        axis.name = "IMU_Axis_" + name;
        axis.transform.SetParent(orientationIndicator.transform);

        // Position and orient the cylinder
        axis.transform.localScale = new Vector3(indicatorScale * 0.1f, indicatorScale, indicatorScale * 0.1f);
        axis.transform.position = direction * indicatorScale * 0.5f;

        // Rotate to align with direction (cylinder points up by default)
        axis.transform.rotation = Quaternion.FromToRotation(Vector3.up, direction);

        // Apply color
        Renderer renderer = axis.GetComponent<Renderer>();
        if (renderer != null)
        {
            Material material = new Material(Shader.Find("Unlit/Color"));
            material.color = color;
            renderer.material = material;
        }

        // Remove collider for performance
        DestroyImmediate(axis.GetComponent<Collider>());

        return axis;
    }

    void CreateAccelerationIndicator()
    {
        if (accelerationVector == null && showAcceleration)
        {
            accelerationVector = new GameObject("IMU_Acceleration");
            accelerationVector.transform.SetParent(transform);

            // Create a simple arrow to show acceleration direction
            CreateArrow(accelerationVector.transform, accelerationColor);
        }
    }

    void CreateAngularVelocityIndicator()
    {
        if (angularVelocityIndicator == null && showAngularVelocity)
        {
            angularVelocityIndicator = new GameObject("IMU_AngularVelocity");
            angularVelocityIndicator.transform.SetParent(transform);

            // Create a rotation indicator
            CreateRotationIndicator(angularVelocityIndicator.transform, angularVelocityColor);
        }
    }

    void CreateArrow(Transform parent, Color color)
    {
        // Create shaft
        GameObject shaft = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        shaft.transform.SetParent(parent);
        shaft.transform.localScale = new Vector3(0.01f, 0.5f, 0.01f);
        shaft.transform.position = Vector3.up * 0.25f; // Half the length up

        // Create head
        GameObject head = GameObject.CreatePrimitive(PrimitiveType.Cone);
        head.transform.SetParent(parent);
        head.transform.localScale = new Vector3(0.03f, 0.1f, 0.03f);
        head.transform.position = Vector3.up * 0.55f; // Above the shaft
        head.transform.rotation = Quaternion.Euler(180, 0, 0); // Point upward

        // Apply colors
        Renderer shaftRenderer = shaft.GetComponent<Renderer>();
        Renderer headRenderer = head.GetComponent<Renderer>();

        if (shaftRenderer != null)
        {
            Material shaftMaterial = new Material(Shader.Find("Unlit/Color"));
            shaftMaterial.color = color;
            shaftRenderer.material = shaftMaterial;
        }

        if (headRenderer != null)
        {
            Material headMaterial = new Material(Shader.Find("Unlit/Color"));
            headMaterial.color = color;
            headRenderer.material = headMaterial;
        }

        // Remove colliders for performance
        DestroyImmediate(shaft.GetComponent<Collider>());
        DestroyImmediate(head.GetComponent<Collider>());
    }

    void CreateRotationIndicator(Transform parent, Color color)
    {
        // Create a simple rotation visualization using a curved arrow
        GameObject rotationIndicator = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        rotationIndicator.transform.SetParent(parent);
        rotationIndicator.transform.localScale = new Vector3(0.01f, 0.01f, 0.2f);
        rotationIndicator.transform.position = Vector3.zero;

        Renderer renderer = rotationIndicator.GetComponent<Renderer>();
        if (renderer != null)
        {
            Material material = new Material(Shader.Find("Unlit/Color"));
            material.color = color;
            renderer.material = material;
        }

        DestroyImmediate(rotationIndicator.GetComponent<Collider>());
    }

    void Update()
    {
        UpdateVisualizations();
    }

    void UpdateVisualizations()
    {
        if (showAllVisualizations || showOrientation)
        {
            UpdateOrientationVisualization();
        }

        if (showAllVisualizations || showAcceleration)
        {
            UpdateAccelerationVisualization();
        }

        if (showAllVisualizations || showAngularVelocity)
        {
            UpdateAngularVelocityVisualization();
        }
    }

    void UpdateOrientationVisualization()
    {
        if (orientationIndicator != null)
        {
            orientationIndicator.transform.rotation = orientation;
        }
    }

    void UpdateAccelerationVisualization()
    {
        if (accelerationVector != null && showAcceleration)
        {
            // Scale and position the acceleration vector
            Vector3 scaledAcceleration = linearAcceleration * accelerationScale;
            accelerationVector.transform.localScale = new Vector3(
                accelerationVector.transform.localScale.x,
                Mathf.Max(0.1f, scaledAcceleration.magnitude), // Don't let it become invisible
                accelerationVector.transform.localScale.z
            );

            // Point in the direction of acceleration
            if (scaledAcceleration.magnitude > 0.001f) // Avoid zero vector
            {
                accelerationVector.transform.rotation =
                    Quaternion.LookRotation(scaledAcceleration.normalized, Vector3.up);
            }
        }
    }

    void UpdateAngularVelocityVisualization()
    {
        if (angularVelocityIndicator != null && showAngularVelocity)
        {
            // Visualize angular velocity as rotation of the indicator
            Vector3 rotationAxis = angularVelocity.normalized;
            float rotationSpeed = angularVelocity.magnitude * angularVelocityScale;

            if (rotationAxis.magnitude > 0.001f) // Avoid zero vector
            {
                angularVelocityIndicator.transform.Rotate(rotationAxis, rotationSpeed * Time.deltaTime * 100f);
            }
        }
    }

    public void UpdateIMUData(Vector3 acceleration, Vector3 gyro, Quaternion orient)
    {
        linearAcceleration = acceleration;
        angularVelocity = gyro;
        orientation = orient;
    }

    public void SetIndicatorScale(float newScale)
    {
        indicatorScale = newScale;
        if (orientationIndicator != null)
        {
            // Rebuild the indicator with new scale
            foreach (Transform child in orientationIndicator.transform)
            {
                if (child.name.StartsWith("IMU_Axis_"))
                {
                    // Update the scale of axis indicators
                    child.localScale = new Vector3(indicatorScale * 0.1f, indicatorScale, indicatorScale * 0.1f);
                    child.position = child.forward * indicatorScale * 0.5f;
                }
            }
        }
    }

    public void ToggleVisualization(string visualizationType, bool enable)
    {
        switch (visualizationType.ToLower())
        {
            case "orientation":
                showOrientation = enable;
                orientationIndicator.SetActive(enable);
                break;
            case "acceleration":
                showAcceleration = enable;
                accelerationVector.SetActive(enable);
                break;
            case "angularvelocity":
                showAngularVelocity = enable;
                angularVelocityIndicator.SetActive(enable);
                break;
        }
    }
}
```

## Multi-Sensor Fusion Visualization

### Combined Sensor Data Visualization

Create a system that visualizes multiple sensor types together:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class MultiSensorVisualizer : MonoBehaviour
{
    [Header("Sensor Visualization")]
    public PointCloudVisualizer lidarVisualizer;
    public LidarScanVisualizer scanVisualizer;
    public DepthCameraVisualizer depthVisualizer;
    public IMUVisualizer imuVisualizer;

    [Header("Sensor Status Indicators")]
    public GameObject statusPanel;
    public List<GameObject> sensorIndicators;

    [Header("Visualization Settings")]
    public bool autoUpdate = true;
    public float updateInterval = 0.1f;

    private float lastUpdateTime;
    private Dictionary<string, bool> sensorStatus;

    void Start()
    {
        InitializeMultiSensorVisualizer();
    }

    void InitializeMultiSensorVisualizer()
    {
        sensorStatus = new Dictionary<string, bool>();

        // Initialize sensor status
        sensorStatus["LiDAR"] = false;
        sensorStatus["DepthCamera"] = false;
        sensorStatus["IMU"] = false;

        // Create status indicators if not provided
        if (statusPanel == null)
        {
            CreateStatusPanel();
        }

        lastUpdateTime = Time.time;
    }

    void CreateStatusPanel()
    {
        statusPanel = new GameObject("SensorStatusPanel");
        statusPanel.transform.SetParent(transform);

        // Create individual status indicators
        foreach (string sensorName in sensorStatus.Keys)
        {
            GameObject indicator = CreateStatusIndicator(sensorName);
            indicator.transform.SetParent(statusPanel.transform);
            sensorIndicators.Add(indicator);
        }
    }

    GameObject CreateStatusIndicator(string sensorName)
    {
        GameObject indicator = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        indicator.name = sensorName + "_Status";
        indicator.transform.localScale = Vector3.one * 0.05f;

        // Position indicators in a row
        int index = sensorIndicators.Count;
        indicator.transform.localPosition = new Vector3(index * 0.15f, 0, 0);

        // Initially red (inactive)
        Renderer renderer = indicator.GetComponent<Renderer>();
        if (renderer != null)
        {
            Material material = new Material(Shader.Find("Unlit/Color"));
            material.color = Color.red; // Red = inactive
            renderer.material = material;
        }

        // Remove collider
        DestroyImmediate(indicator.GetComponent<Collider>());

        return indicator;
    }

    void Update()
    {
        if (autoUpdate && Time.time - lastUpdateTime > updateInterval)
        {
            UpdateSensorStatusIndicators();
            lastUpdateTime = Time.time;
        }
    }

    void UpdateSensorStatusIndicators()
    {
        // Update status indicators based on sensor activity
        for (int i = 0; i < sensorIndicators.Count; i++)
        {
            string sensorName = sensorStatus.Keys.ElementAt(i);
            GameObject indicator = sensorIndicators[i];

            if (indicator != null && sensorStatus.ContainsKey(sensorName))
            {
                Renderer renderer = indicator.GetComponent<Renderer>();
                if (renderer != null)
                {
                    // Green if active, red if inactive
                    renderer.material.color = sensorStatus[sensorName] ? Color.green : Color.red;
                }
            }
        }
    }

    public void UpdateLiDARData(List<Vector3> points, Color color)
    {
        if (lidarVisualizer != null)
        {
            lidarVisualizer.UpdatePointCloud(points, color);
            sensorStatus["LiDAR"] = true;
        }

        if (scanVisualizer != null)
        {
            // Convert point cloud to scan representation for visualization
            ConvertPointCloudToScan(points);
        }
    }

    void ConvertPointCloudToScan(List<Vector3> points)
    {
        // Simplified conversion - in practice, you'd use proper scan data
        List<float> ranges = new List<float>();
        float angleIncrement = Mathf.PI * 2 / 360; // 360 degree resolution

        // Group points by angle for scan representation
        for (int i = 0; i < 360; i++)
        {
            float angle = i * angleIncrement;
            float minRange = float.MaxValue;

            foreach (Vector3 point in points)
            {
                float pointAngle = Mathf.Atan2(point.z, point.x);
                float pointRange = point.magnitude;

                // Consider points within a small angular range
                if (Mathf.Abs(Mathf.DeltaAngle(angle * Mathf.Rad2Deg, pointAngle * Mathf.Rad2Deg)) < 1f)
                {
                    if (pointRange < minRange)
                        minRange = pointRange;
                }
            }

            ranges.Add(minRange == float.MaxValue ? 0 : minRange);
        }

        if (scanVisualizer != null)
        {
            scanVisualizer.UpdateScanData(ranges, 0, angleIncrement);
        }
    }

    public void UpdateDepthData(float[,] depthData, int width, int height)
    {
        if (depthVisualizer != null)
        {
            depthVisualizer.UpdateDepthData(depthData, width, height);
            sensorStatus["DepthCamera"] = true;
        }
    }

    public void UpdateIMUData(Vector3 acceleration, Vector3 gyro, Quaternion orientation)
    {
        if (imuVisualizer != null)
        {
            imuVisualizer.UpdateIMUData(acceleration, gyro, orientation);
            sensorStatus["IMU"] = true;
        }
    }

    public void ClearSensorData(string sensorType)
    {
        switch (sensorType.ToLower())
        {
            case "lidar":
                if (lidarVisualizer != null)
                    lidarVisualizer.ClearPointCloud();
                sensorStatus["LiDAR"] = false;
                break;
            case "depth":
                if (depthVisualizer != null)
                    depthVisualizer.ClearPointCloud();
                sensorStatus["DepthCamera"] = false;
                break;
        }
    }

    public Dictionary<string, bool> GetSensorStatus()
    {
        return new Dictionary<string, bool>(sensorStatus);
    }

    public void SetUpdateInterval(float interval)
    {
        updateInterval = Mathf.Max(0.01f, interval); // Minimum 10ms
    }
}
```

## Performance Optimization for Sensor Visualization

### Efficient Visualization Techniques

Optimize sensor visualization for real-time performance:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class OptimizedSensorVisualization : MonoBehaviour
{
    [Header("Performance Settings")]
    public int maxPointsPerFrame = 1000; // Max points to process per frame
    public float targetFrameRate = 30f;
    public bool enableDynamicReduction = true;
    public float reductionThreshold = 0.7f; // Reduce when below 70% of target FPS

    [Header("LOD Settings")]
    public bool enableLOD = true;
    public float lodDistanceNear = 5f;
    public float lodDistanceFar = 20f;
    public int pointsNear = 1000;
    public int pointsFar = 100;

    private float lastFrameTime;
    private int frameCount;
    private float accumulatedFrameTime;
    private bool isReducingDetail = false;

    void Start()
    {
        lastFrameTime = Time.realtimeSinceStartup;
        frameCount = 0;
        accumulatedFrameTime = 0f;
    }

    void Update()
    {
        frameCount++;
        accumulatedFrameTime += Time.unscaledDeltaTime;

        float currentTime = Time.realtimeSinceStartup;
        if (currentTime - lastFrameTime >= 1.0f) // Check every second
        {
            float frameRate = frameCount / (currentTime - lastFrameTime);

            // Adjust detail level based on performance
            AdjustDetailLevel(frameRate);

            frameCount = 0;
            lastFrameTime = currentTime;
            accumulatedFrameTime = 0f;
        }
    }

    void AdjustDetailLevel(float currentFrameRate)
    {
        float targetRatio = currentFrameRate / targetFrameRate;

        if (targetRatio < reductionThreshold && !isReducingDetail)
        {
            // Reduce detail to improve performance
            isReducingDetail = true;
            ReduceVisualizationDetail();
        }
        else if (targetRatio > reductionThreshold * 1.2f && isReducingDetail)
        {
            // Can afford to increase detail
            isReducingDetail = false;
            IncreaseVisualizationDetail();
        }
    }

    void ReduceVisualizationDetail()
    {
        maxPointsPerFrame = Mathf.RoundToInt(maxPointsPerFrame * 0.7f);
        if (enableLOD)
        {
            pointsNear = Mathf.RoundToInt(pointsNear * 0.7f);
            pointsFar = Mathf.RoundToInt(pointsFar * 0.7f);
        }
    }

    void IncreaseVisualizationDetail()
    {
        maxPointsPerFrame = Mathf.Min(
            Mathf.RoundToInt(maxPointsPerFrame * 1.1f),
            maxPointsPerFrame * 2
        );

        if (enableLOD)
        {
            pointsNear = Mathf.Min(
                Mathf.RoundToInt(pointsNear * 1.1f),
                pointsNear * 2
            );
            pointsFar = Mathf.Min(
                Mathf.RoundToInt(pointsFar * 1.1f),
                pointsFar * 2
            );
        }
    }

    public void OptimizePointCloudVisualization(List<Vector3> points, ref List<Vector3> optimizedPoints)
    {
        if (!enableDynamicReduction)
        {
            optimizedPoints = points;
            return;
        }

        int step = Mathf.Max(1, points.Count / maxPointsPerFrame);

        optimizedPoints.Clear();
        for (int i = 0; i < points.Count; i += step)
        {
            optimizedPoints.Add(points[i]);
        }
    }

    public int GetMaxPointsPerFrame()
    {
        return maxPointsPerFrame;
    }

    public void SetTargetFrameRate(float frameRate)
    {
        targetFrameRate = Mathf.Max(10f, frameRate);
        reductionThreshold = 0.7f; // Keep the same ratio
    }
}
```

## Hands-On Exercise: Sensor Visualization Implementation

### Step 1: Implement LiDAR Visualization

1. Create the PointCloudVisualizer script and test with sample point cloud data
2. Verify that points are displayed correctly in 3D space
3. Test performance with different point counts

### Step 2: Add Depth Camera Visualization

1. Implement the DepthCameraVisualizer for 3D reconstruction
2. Test with sample depth data
3. Verify that the point cloud represents the environment correctly

### Step 3: Create IMU Orientation Display

1. Implement the IMUVisualizer for orientation and motion
2. Test with sample IMU data
3. Verify that orientation and motion are displayed intuitively

### Step 4: Combine Multiple Sensors

1. Create the MultiSensorVisualizer to combine all sensor types
2. Test with synchronized sensor data
3. Verify that all sensor visualizations work together

### Step 5: Optimize for Performance

1. Implement the OptimizedSensorVisualization techniques
2. Test performance on target hardware
3. Verify that visualizations maintain quality while achieving target frame rates

## Assessment

After completing this section, you should be able to:
1. Create real-time visualizations for different sensor types
2. Implement efficient rendering techniques for large datasets
3. Design intuitive visual indicators for sensor status
4. Optimize visualization performance for real-time applications
5. Troubleshoot common visualization issues

## Troubleshooting Common Issues

### Performance Issues
- Use point reduction techniques for large datasets
- Implement Level of Detail (LOD) systems
- Consider using GPU instancing for many similar objects
- Use object pooling for frequently created/destroyed visual elements

### Visualization Problems
- Verify coordinate system consistency
- Check data ranges and scaling
- Validate that visualization updates are synchronized with data updates
- Ensure proper color mapping for depth/intensity values

### Memory Issues
- Implement efficient data structures for large point clouds
- Use streaming for continuous data
- Consider using Unity's Job System for data processing

## Next Steps

Continue to learn about sensor integration procedures to complete the sensor visualization and integration pipeline in your digital twin environment.