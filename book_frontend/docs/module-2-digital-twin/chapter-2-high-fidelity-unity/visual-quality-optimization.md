---
sidebar_position: 4
title: 'Visual Quality Optimization'
---

# Visual Quality Optimization

## Overview

This section covers techniques for optimizing visual quality in Unity while maintaining performance on target hardware. You'll learn how to balance visual fidelity with real-time performance requirements for digital twin applications.

## Learning Objectives

By the end of this section, you will be able to:

- Apply optimization techniques for real-time rendering
- Balance visual quality with performance requirements
- Implement Level of Detail (LOD) systems for complex models
- Optimize materials and shaders for better performance
- Troubleshoot performance issues in Unity scenes

## Performance vs Quality Trade-offs

### Understanding the Balance

In digital twin applications, you need to balance three key factors:

1. **Visual Quality**: How realistic and detailed the visualization appears
2. **Performance**: Frame rate and responsiveness of the application
3. **Hardware Constraints**: Target hardware capabilities and limitations

The goal is to achieve the highest acceptable visual quality while maintaining target performance (30+ FPS on mid-range hardware).

### Performance Metrics

Key metrics to monitor:
- **Frame Rate**: Target 30+ FPS for smooth interaction
- **Draw Calls**: Keep under 2000 for optimal performance
- **Triangles**: Monitor triangle count in complex scenes
- **Memory Usage**: Track texture and model memory consumption

## Geometry Optimization

### Mesh Simplification

Reduce polygon count while maintaining visual quality:

```csharp
using UnityEngine;

public class MeshOptimization : MonoBehaviour
{
    [Header("Optimization Settings")]
    public float simplificationRatio = 0.5f; // Keep 50% of original triangles
    public bool optimizeAtRuntime = false;

    [Header("LOD Settings")]
    public bool useLOD = true;
    public float[] lodDistances = {10f, 30f, 50f};

    private LODGroup lodGroup;
    private Mesh originalMesh;

    void Start()
    {
        if (optimizeAtRuntime)
        {
            OptimizeMesh();
        }

        if (useLOD)
        {
            SetupLOD();
        }
    }

    void OptimizeMesh()
    {
        MeshFilter meshFilter = GetComponent<MeshFilter>();
        if (meshFilter != null && meshFilter.sharedMesh != null)
        {
            originalMesh = meshFilter.sharedMesh;

            // In a real implementation, you would use a mesh simplification algorithm
            // For this example, we'll just log the triangle count
            Debug.Log($"Original triangles: {originalMesh.triangles.Length / 3}");

            // The actual simplification would go here
            // This is a placeholder for the concept
        }
    }

    void SetupLOD()
    {
        lodGroup = gameObject.AddComponent<LODGroup>();

        // This is a conceptual example - actual LOD setup requires multiple mesh renderers
        LOD[] lods = new LOD[lodDistances.Length];

        for (int i = 0; i < lodDistances.Length; i++)
        {
            // Calculate screen relative height (simplified)
            float screenRelativeHeight = lodDistances[i] / 100f;

            // In a real implementation, you would have different mesh renderers for each LOD
            Renderer[] renderers = {GetComponent<Renderer>()}; // Placeholder
            lods[i] = new LOD(screenRelativeHeight, renderers);
        }

        lodGroup.SetLODs(lods);
        lodGroup.RecalculateBounds();
    }

    public void SetSimplificationRatio(float ratio)
    {
        simplificationRatio = Mathf.Clamp(ratio, 0.1f, 1.0f);
        if (optimizeAtRuntime)
        {
            OptimizeMesh();
        }
    }
}
```

### Instancing for Multiple Objects

Use GPU instancing for multiple similar objects:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class ObjectInstancing : MonoBehaviour
{
    [Header("Instancing Settings")]
    public GameObject prefab;
    public int instanceCount = 100;
    public float spawnRadius = 10f;

    private List<GameObject> instances;
    private MaterialPropertyBlock materialPropertyBlock;

    void Start()
    {
        CreateInstances();
    }

    void CreateInstances()
    {
        instances = new List<GameObject>();
        materialPropertyBlock = new MaterialPropertyBlock();

        for (int i = 0; i < instanceCount; i++)
        {
            GameObject instance = Instantiate(prefab);

            // Randomize position
            Vector3 randomPos = Random.insideUnitSphere * spawnRadius;
            instance.transform.position = randomPos;

            // Randomize rotation
            instance.transform.rotation = Random.rotation;

            // Randomize scale slightly
            float scale = Random.Range(0.8f, 1.2f);
            instance.transform.localScale = Vector3.one * scale;

            instances.Add(instance);
        }
    }

    // For GPU instancing, you would use Graphics.DrawMeshInstanced
    // This is a simplified example showing the concept
}
```

## Material and Shader Optimization

### Optimized Material Setup

Create performance-conscious materials:

```csharp
using UnityEngine;

public class OptimizedMaterialSetup : MonoBehaviour
{
    [Header("Material Optimization")]
    public bool useMobileShaders = false;
    public bool optimizeTextures = true;
    public int maxTextureSize = 1024;

    [Header("Performance Settings")]
    public bool enableDynamicBatching = true;
    public bool useOcclusionCulling = true;

    void Start()
    {
        SetupOptimizedMaterials();
    }

    void SetupOptimizedMaterials()
    {
        Renderer[] renderers = GetComponentsInChildren<Renderer>();

        foreach (Renderer renderer in renderers)
        {
            Material[] materials = renderer.materials;

            for (int i = 0; i < materials.Length; i++)
            {
                Material material = materials[i];

                // Use mobile-friendly shaders when needed
                if (useMobileShaders)
                {
                    // Replace complex shaders with simpler alternatives
                    if (material.shader.name.Contains("Standard"))
                    {
                        material.shader = Shader.Find("Mobile/Diffuse");
                    }
                    else if (material.shader.name.Contains("Standard (Specular setup)"))
                    {
                        material.shader = Shader.Find("Mobile/VertexLit");
                    }
                }

                // Optimize textures
                if (optimizeTextures)
                {
                    OptimizeMaterialTextures(material);
                }
            }
        }
    }

    void OptimizeMaterialTextures(Material material)
    {
        // Get all texture properties of the material
        string[] texturePropertyNames = {
            "_MainTex", "_BumpMap", "_MetallicGlossMap",
            "_OcclusionMap", "_EmissionMap", "_DetailMask", "_DetailAlbedoMap"
        };

        foreach (string propertyName in texturePropertyNames)
        {
            if (material.HasProperty(propertyName))
            {
                Texture texture = material.GetTexture(propertyName);
                if (texture != null)
                {
                    OptimizeTexture(texture as Texture2D);
                }
            }
        }
    }

    void OptimizeTexture(Texture2D texture)
    {
        if (texture == null) return;

        // In a real implementation, you would resize or compress textures
        // This is conceptual - actual texture optimization requires different approaches
        Debug.Log($"Optimizing texture: {texture.name}");
    }

    public void SetMobileOptimization(bool mobileOptimized)
    {
        useMobileShaders = mobileOptimized;
        SetupOptimizedMaterials();
    }
}
```

### Shader Variants Management

Reduce shader variants to improve performance:

```csharp
using UnityEngine;

public class ShaderOptimization : MonoBehaviour
{
    [Header("Shader Settings")]
    public bool enableStaticBatching = true;
    public bool optimizeForMobile = false;

    void Start()
    {
        OptimizeShaders();
    }

    void OptimizeShaders()
    {
        // Reduce shader variants by disabling unnecessary features
        Shader.globalMaximumLOD = optimizeForMobile ? 300 : 600;

        // For specific shaders, you might want to use simpler variants
        Shader.EnableKeyword("FOG_OFF");  // Disable fog if not needed
        Shader.DisableKeyword("DIRLIGHTMAP_OFF");  // Enable if needed

        // Optimize renderer settings
        Renderer[] renderers = FindObjectsOfType<Renderer>();
        foreach (Renderer renderer in renderers)
        {
            // Enable static batching for static objects
            if (enableStaticBatching && !renderer.CompareTag("Dynamic"))
            {
                renderer.gameObject.isStatic = true;
            }
        }
    }

    public void ToggleMobileOptimization(bool mobile)
    {
        optimizeForMobile = mobile;
        OptimizeShaders();
    }
}
```

## Lighting Optimization

### Efficient Lighting Setup

Create performance-conscious lighting:

```csharp
using UnityEngine;

public class EfficientLightingSetup : MonoBehaviour
{
    [Header("Light Optimization")]
    public int maxRealtimeLights = 4;
    public bool useLightProbes = true;
    public bool optimizeShadows = true;

    [Header("Light Settings")]
    public float shadowDistance = 50f;
    public float shadowResolution = 1024f;

    void Start()
    {
        SetupEfficientLighting();
    }

    void SetupEfficientLighting()
    {
        // Limit real-time lights
        Light[] allLights = FindObjectsOfType<Light>();

        int realtimeLights = 0;
        foreach (Light light in allLights)
        {
            if (light.type == LightType.Point || light.type == LightType.Spot)
            {
                if (realtimeLights >= maxRealtimeLights)
                {
                    // Convert to baked light if too many real-time lights
                    light.lightmapBakeType = LightmapBakeType.Baked;
                }
                else
                {
                    realtimeLights++;
                }
            }
        }

        // Optimize shadow settings
        if (optimizeShadows)
        {
            QualitySettings.shadowDistance = shadowDistance;
            QualitySettings.shadowResolution = (ShadowResolution)Mathf.RoundToInt(shadowResolution / 256f);
        }

        // Use light probes for complex lighting
        if (useLightProbes)
        {
            SetupLightProbes();
        }
    }

    void SetupLightProbes()
    {
        // In a real implementation, you would place light probes strategically
        // This is a conceptual example
        Debug.Log("Setting up light probes for efficient lighting");
    }

    public void SetLightingQuality(int maxLights, bool optimizeShadowsParam)
    {
        maxRealtimeLights = maxLights;
        optimizeShadows = optimizeShadowsParam;
        SetupEfficientLighting();
    }
}
```

## Post-Processing Optimization

### Lightweight Post-Processing

Use performance-conscious post-processing effects:

```csharp
using UnityEngine;

public class LightweightPostProcessing : MonoBehaviour
{
    [Header("Post-Processing Settings")]
    public bool enableBloom = true;
    public bool enableColorGrading = true;
    public bool enableAmbientOcclusion = false; // Expensive, disable on lower-end hardware
    public float renderScale = 1.0f; // Reduce render scale for better performance

    [Header("Performance Settings")]
    public bool dynamicQualityAdjustment = true;
    public float targetFrameRate = 30f;

    private float lastFrameRateCheck;
    private int frameCount = 0;
    private float lastFrameTime = 0;

    void Start()
    {
        SetupPostProcessing();
        lastFrameTime = Time.time;
    }

    void SetupPostProcessing()
    {
        // Adjust render scale for performance
        Camera.main.renderingPath = RenderingPath.Forward; // Forward rendering is often faster
        Camera.main.allowHDR = false; // Disable HDR for better performance

        // In a real implementation with URP/HDRP, you would configure post-process volumes
        // This is a conceptual example
        Debug.Log("Post-processing setup completed");
    }

    void Update()
    {
        if (dynamicQualityAdjustment)
        {
            CheckPerformanceAndAdjustQuality();
        }
    }

    void CheckPerformanceAndAdjustQuality()
    {
        frameCount++;
        float currentTime = Time.time;
        float frameTime = currentTime - lastFrameTime;

        if (frameTime >= 1.0f) // Check every second
        {
            float currentFrameRate = frameCount / frameTime;

            // Adjust quality based on performance
            if (currentFrameRate < targetFrameRate * 0.8f) // If significantly below target
            {
                ReduceQualitySettings();
            }
            else if (currentFrameRate > targetFrameRate * 1.2f) // If significantly above target
            {
                IncreaseQualitySettings();
            }

            frameCount = 0;
            lastFrameTime = currentTime;
        }
    }

    void ReduceQualitySettings()
    {
        // Reduce quality for better performance
        if (enableAmbientOcclusion)
        {
            enableAmbientOcclusion = false;
            Debug.Log("Reducing quality: Disabled Ambient Occlusion");
        }
        else if (renderScale > 0.7f)
        {
            renderScale = Mathf.Max(0.7f, renderScale - 0.1f);
            Debug.Log($"Reducing quality: Render scale to {renderScale}");
        }
    }

    void IncreaseQualitySettings()
    {
        // Increase quality if performance allows
        if (!enableAmbientOcclusion && renderScale < 1.0f)
        {
            enableAmbientOcclusion = true;
            Debug.Log("Increasing quality: Enabled Ambient Occlusion");
        }
        else if (renderScale < 1.0f)
        {
            renderScale = Mathf.Min(1.0f, renderScale + 0.05f);
            Debug.Log($"Increasing quality: Render scale to {renderScale}");
        }
    }

    public void SetQualityPreset(int preset) // 0=Low, 1=Medium, 2=High
    {
        switch (preset)
        {
            case 0: // Low
                enableAmbientOcclusion = false;
                renderScale = 0.7f;
                break;
            case 1: // Medium
                enableAmbientOcclusion = true;
                renderScale = 0.85f;
                break;
            case 2: // High
                enableAmbientOcclusion = true;
                renderScale = 1.0f;
                break;
        }
        SetupPostProcessing();
    }
}
```

## Texture Optimization

### Efficient Texture Management

Optimize textures for better performance:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class TextureOptimization : MonoBehaviour
{
    [Header("Texture Settings")]
    public bool compressTextures = true;
    public bool mipmapTextures = true;
    public int maxTextureSize = 1024;
    public FilterMode filterMode = FilterMode.Bilinear;

    [Header("Memory Management")]
    public bool enableTextureStreaming = true;
    public float textureStreamingBudget = 50f; // MB

    private Dictionary<string, Texture2D> textureCache;

    void Start()
    {
        textureCache = new Dictionary<string, Texture2D>();
        SetupTextureOptimization();
    }

    void SetupTextureOptimization()
    {
        // Configure texture streaming
        if (enableTextureStreaming)
        {
            QualitySettings.streamingMipmapsActive = true;
            QualitySettings.streamingMipmapsMaxLevelReduction = 2;
            QualitySettings.streamingMipmapsMemoryBudget = textureStreamingBudget;
        }

        // Apply settings to materials in the scene
        ApplyTextureOptimizations();
    }

    void ApplyTextureOptimizations()
    {
        Renderer[] renderers = FindObjectsOfType<Renderer>();

        foreach (Renderer renderer in renderers)
        {
            foreach (Material material in renderer.sharedMaterials)
            {
                OptimizeMaterialTextures(material);
            }
        }
    }

    void OptimizeMaterialTextures(Material material)
    {
        if (material == null) return;

        // Get all texture properties
        string[] texturePropertyNames = {
            "_MainTex", "_BumpMap", "_MetallicGlossMap",
            "_OcclusionMap", "_EmissionMap"
        };

        foreach (string propertyName in texturePropertyNames)
        {
            if (material.HasProperty(propertyName))
            {
                Texture texture = material.GetTexture(propertyName);
                if (texture != null && texture is Texture2D texture2D)
                {
                    OptimizeSingleTexture(texture2D);
                }
            }
        }
    }

    void OptimizeSingleTexture(Texture2D texture)
    {
        if (texture == null) return;

        // In a real implementation, you would modify the texture import settings
        // This is conceptual - actual texture optimization in runtime is limited
        Debug.Log($"Optimizing texture: {texture.name}, Size: {texture.width}x{texture.height}");
    }

    public void SetTextureQuality(int qualityLevel) // 0=Low, 1=Medium, 2=High
    {
        switch (qualityLevel)
        {
            case 0: // Low
                maxTextureSize = 512;
                filterMode = FilterMode.Point;
                break;
            case 1: // Medium
                maxTextureSize = 1024;
                filterMode = FilterMode.Bilinear;
                break;
            case 2: // High
                maxTextureSize = 2048;
                filterMode = FilterMode.Trilinear;
                break;
        }
        ApplyTextureOptimizations();
    }
}
```

## Performance Monitoring

### Performance Monitoring System

Implement a system to monitor performance:

```csharp
using UnityEngine;
using UnityEngine.UI;

public class PerformanceMonitor : MonoBehaviour
{
    [Header("Monitoring Settings")]
    public Text performanceText;
    public float updateInterval = 0.5f;
    public bool logToConsole = false;

    [Header("Performance Goals")]
    public float targetFrameRate = 30f;
    public float warningFrameRate = 20f;
    public float criticalFrameRate = 10f;

    private float lastUpdate;
    private int frameCount;
    private float accumulatedFrameTime;
    private Color normalColor = Color.green;
    private Color warningColor = Color.yellow;
    private Color criticalColor = Color.red;

    void Start()
    {
        lastUpdate = Time.realtimeSinceStartup;
        frameCount = 0;
        accumulatedFrameTime = 0f;
    }

    void Update()
    {
        frameCount++;
        accumulatedFrameTime += Time.unscaledDeltaTime;

        float currentTime = Time.realtimeSinceStartup;
        if (currentTime - lastUpdate >= updateInterval)
        {
            float frameRate = frameCount / (currentTime - lastUpdate);
            float averageFrameTime = (accumulatedFrameTime / frameCount) * 1000f; // in ms

            UpdatePerformanceDisplay(frameRate, averageFrameTime);

            frameCount = 0;
            lastUpdate = currentTime;
            accumulatedFrameTime = 0f;
        }
    }

    void UpdatePerformanceDisplay(float frameRate, float avgFrameTime)
    {
        string performanceInfo = $"FPS: {frameRate:F1}\n" +
                                $"Frame Time: {avgFrameTime:F1}ms\n" +
                                $"Target: {targetFrameRate} FPS";

        if (performanceText != null)
        {
            performanceText.text = performanceInfo;

            // Color code based on performance
            if (frameRate < criticalFrameRate)
            {
                performanceText.color = criticalColor;
            }
            else if (frameRate < warningFrameRate)
            {
                performanceText.color = warningColor;
            }
            else
            {
                performanceText.color = normalColor;
            }
        }

        if (logToConsole)
        {
            string logLevel = frameRate < warningFrameRate ? "Warning" : "Info";
            Debug.Log($"[{logLevel}] Performance: {frameRate:F1} FPS, {avgFrameTime:F1}ms avg frame time");
        }
    }

    public void SetTargetFrameRate(float target)
    {
        targetFrameRate = target;
        warningFrameRate = target * 0.66f;  // 66% of target
        criticalFrameRate = target * 0.33f; // 33% of target
    }
}
```

## Hands-On Exercise: Performance Optimization

### Step 1: Profile Current Scene

1. Create a complex scene with multiple robots and environment objects
2. Add the PerformanceMonitor script to track current performance
3. Identify the current frame rate and bottlenecks

### Step 2: Apply Geometry Optimization

1. Implement LOD systems for complex robot models
2. Reduce polygon count where possible
3. Use instancing for multiple similar objects
4. Measure performance improvement

### Step 3: Optimize Materials and Lighting

1. Simplify shaders for better performance
2. Reduce the number of real-time lights
3. Optimize texture sizes and compression
4. Measure performance improvement

### Step 4: Implement Dynamic Quality Adjustment

1. Add the dynamic quality adjustment system
2. Test automatic quality reduction under stress
3. Verify that quality increases when performance allows

### Step 5: Validate on Target Hardware

1. Test the optimized scene on mid-range hardware
2. Verify that frame rate stays above 30 FPS
3. Ensure visual quality remains acceptable

## Assessment

After completing this section, you should be able to:
1. Apply optimization techniques for real-time rendering
2. Balance visual quality with performance requirements
3. Implement Level of Detail (LOD) systems for complex models
4. Optimize materials and shaders for better performance
5. Monitor and adjust performance in real-time

## Troubleshooting Common Issues

### Low Frame Rate
- Reduce polygon count in models
- Simplify shaders and materials
- Limit real-time lighting effects
- Use occlusion culling

### High Memory Usage
- Compress textures appropriately
- Use texture atlasing
- Implement object pooling
- Reduce texture sizes where possible

### Visual Quality Loss
- Find the right balance between quality and performance
- Use progressive quality reduction
- Prioritize important visual elements

## Next Steps

Continue to the exercises section to practice implementing optimization techniques in Unity.