---
sidebar_position: 3
title: 'Human-Robot Interaction'
---

# Human-Robot Interaction

## Overview

In this section, you'll learn how to implement intuitive human-robot interaction interfaces in Unity. You'll understand how to create camera controls, manipulation tools, and other interactive elements that allow users to engage with the digital twin effectively.

## Learning Objectives

By the end of this section, you will be able to:

- Implement camera controls for navigating around the robot
- Create manipulation tools for controlling robot movements
- Design intuitive interfaces for robot interaction
- Troubleshoot common interaction issues
- Integrate interaction systems with physics simulation data

## Camera Control Systems

### Orbit Camera

A fundamental camera control for examining robots from different angles:

```csharp
using UnityEngine;

public class OrbitCamera : MonoBehaviour
{
    [Header("Target Setup")]
    public Transform target; // The robot or point to orbit around
    public float distance = 5.0f;
    public float zoomSpeed = 10.0f;

    [Header("Rotation Settings")]
    public float xSpeed = 250.0f;
    public float ySpeed = 120.0f;
    public float yMinLimit = -20f;
    public float yMaxLimit = 80f;

    [Header("Smoothing")]
    public float xSmooth = 0.05f;
    public float ySmooth = 0.05f;

    float xDeg = 0.0f;
    float yDeg = 0.0f;
    float currentDistance;
    float desiredDistance;
    float correctedDistance;

    void Start()
    {
        Vector3 angles = transform.eulerAngles;
        xDeg = angles.x;
        yDeg = angles.y;

        currentDistance = distance;
        desiredDistance = distance;
        correctedDistance = distance;

        if (GetComponent<Rigidbody>())
            GetComponent<Rigidbody>().freezeRotation = true;
    }

    void LateUpdate()
    {
        if (!target)
            return;

        // Handle mouse input for rotation
        if (Input.GetMouseButton(1)) // Right mouse button
        {
            xDeg += Input.GetAxis("Mouse X") * xSpeed * 0.02f;
            yDeg -= Input.GetAxis("Mouse Y") * ySpeed * 0.02f;
        }

        // Handle zoom with mouse wheel
        desiredDistance -= Input.GetAxis("Mouse ScrollWheel") * Time.deltaTime * zoomSpeed * Mathf.Abs(desiredDistance);

        // Clamp distance
        desiredDistance = Mathf.Clamp(desiredDistance, 1, 100);

        // Smoothly move to target distance
        currentDistance = Mathf.Lerp(currentDistance, desiredDistance, Time.deltaTime * 8f);

        // Calculate position
        yDeg = ClampAngle(yDeg, yMinLimit, yMaxLimit);
        Quaternion rotation = Quaternion.Slerp(transform.rotation, Quaternion.Euler(yDeg, xDeg, 0), 1f);

        Vector3 negDistance = new Vector3(0.0f, 0.0f, -currentDistance);
        Vector3 position = rotation * negDistance + target.position;

        transform.rotation = rotation;
        transform.position = position;
    }

    static float ClampAngle(float angle, float min, float max)
    {
        if (angle < -360)
            angle += 360;
        if (angle > 360)
            angle -= 360;
        return Mathf.Clamp(angle, min, max);
    }
}
```

### First-Person Camera

For immersive interaction with the robot:

```csharp
using UnityEngine;

public class FirstPersonCamera : MonoBehaviour
{
    [Header("Movement Settings")]
    public float moveSpeed = 5.0f;
    public float lookSensitivity = 2.0f;

    [Header("Mouse Settings")]
    public bool lockCursor = true;

    float rotationX = 0f;
    float rotationY = 0f;

    void Start()
    {
        if (lockCursor)
        {
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
        }
    }

    void Update()
    {
        HandleMovement();
        HandleRotation();
    }

    void HandleMovement()
    {
        float horizontal = Input.GetAxis("Horizontal");
        float vertical = Input.GetAxis("Vertical");

        Vector3 direction = new Vector3(horizontal, 0, vertical).normalized;
        direction = transform.TransformDirection(direction);
        direction.y = 0;

        transform.Translate(direction * moveSpeed * Time.deltaTime, Space.World);
    }

    void HandleRotation()
    {
        float mouseX = Input.GetAxis("Mouse X") * lookSensitivity;
        float mouseY = Input.GetAxis("Mouse Y") * lookSensitivity;

        rotationX -= mouseY;
        rotationX = Mathf.Clamp(rotationX, -90f, 90f);

        transform.localRotation = Quaternion.Euler(rotationX, transform.localEulerAngles.y + mouseX, 0);
    }
}
```

## Robot Manipulation Tools

### Joint Control Interface

Create an interface for controlling individual robot joints:

```csharp
using UnityEngine;
using System.Collections.Generic;

public class JointController : MonoBehaviour
{
    [System.Serializable]
    public class JointInfo
    {
        public string name;
        public Transform jointTransform;
        public float minAngle = -90f;
        public float maxAngle = 90f;
        public float currentAngle = 0f;
    }

    public List<JointInfo> joints = new List<JointInfo>();

    [Header("UI Control")]
    public bool useUIControls = true;

    void Update()
    {
        if (useUIControls)
        {
            UpdateJointControls();
        }
    }

    void UpdateJointControls()
    {
        // Example: Control first joint with keyboard
        if (joints.Count > 0)
        {
            JointInfo joint = joints[0];

            if (Input.GetKey(KeyCode.LeftArrow))
            {
                joint.currentAngle -= 50f * Time.deltaTime;
            }
            if (Input.GetKey(KeyCode.RightArrow))
            {
                joint.currentAngle += 50f * Time.deltaTime;
            }

            joint.currentAngle = Mathf.Clamp(joint.currentAngle, joint.minAngle, joint.maxAngle);

            // Apply rotation
            if (joint.jointTransform != null)
            {
                joint.jointTransform.localRotation = Quaternion.Euler(0, joint.currentAngle, 0);
            }
        }
    }

    public void SetJointAngle(int jointIndex, float angle)
    {
        if (jointIndex >= 0 && jointIndex < joints.Count)
        {
            JointInfo joint = joints[jointIndex];
            joint.currentAngle = Mathf.Clamp(angle, joint.minAngle, joint.maxAngle);

            if (joint.jointTransform != null)
            {
                joint.jointTransform.localRotation = Quaternion.Euler(0, joint.currentAngle, 0);
            }
        }
    }
}
```

### Interactive Robot Parts

Make robot parts selectable and manipulable:

```csharp
using UnityEngine;

public class InteractiveRobotPart : MonoBehaviour
{
    [Header("Interaction Properties")]
    public string partName;
    public bool isInteractive = true;
    public Color defaultColor = Color.gray;
    public Color selectedColor = Color.yellow;

    [Header("Highlight Settings")]
    public float highlightIntensity = 1.2f;

    private Material originalMaterial;
    private bool isSelected = false;

    void Start()
    {
        SetupInteraction();
    }

    void SetupInteraction()
    {
        Renderer renderer = GetComponent<Renderer>();
        if (renderer != null && renderer.material != null)
        {
            originalMaterial = renderer.material;
            renderer.material.color = defaultColor;
        }
    }

    void OnMouseDown()
    {
        if (isInteractive)
        {
            ToggleSelection();
        }
    }

    void ToggleSelection()
    {
        isSelected = !isSelected;
        UpdateVisualState();
    }

    void UpdateVisualState()
    {
        Renderer renderer = GetComponent<Renderer>();
        if (renderer != null)
        {
            if (isSelected)
            {
                renderer.material.color = selectedColor;
            }
            else
            {
                renderer.material.color = defaultColor;
            }
        }
    }

    public void HighlightPart()
    {
        isSelected = true;
        UpdateVisualState();
    }

    public void ResetPart()
    {
        isSelected = false;
        UpdateVisualState();
    }
}
```

## Sensor Visualization and Interaction

### Sensor Status Indicators

Visualize sensor status and data:

```csharp
using UnityEngine;

public class SensorVisualizer : MonoBehaviour
{
    [Header("Sensor Configuration")]
    public string sensorName;
    public bool isActive = false;
    public float range = 10f;
    public float fov = 45f;

    [Header("Visualization")]
    public GameObject rangeIndicator;
    public GameObject detectionIndicator;
    public Material activeMaterial;
    public Material inactiveMaterial;

    [Header("Data Display")]
    public bool showRange = true;
    public bool showFOV = true;

    void Start()
    {
        SetupVisualization();
    }

    void SetupVisualization()
    {
        if (rangeIndicator != null)
        {
            rangeIndicator.SetActive(showRange);
            UpdateRangeIndicator();
        }

        if (detectionIndicator != null)
        {
            detectionIndicator.SetActive(false);
        }
    }

    void Update()
    {
        UpdateSensorStatus();
    }

    void UpdateSensorStatus()
    {
        if (rangeIndicator != null && showRange)
        {
            UpdateRangeIndicator();
        }

        UpdateMaterial();
    }

    void UpdateRangeIndicator()
    {
        if (rangeIndicator != null)
        {
            // For a simple sphere to show range
            rangeIndicator.transform.localScale = Vector3.one * range * 2f;
        }
    }

    void UpdateMaterial()
    {
        Renderer renderer = GetComponent<Renderer>();
        if (renderer != null)
        {
            if (isActive && activeMaterial != null)
            {
                renderer.material = activeMaterial;
            }
            else if (!isActive && inactiveMaterial != null)
            {
                renderer.material = inactiveMaterial;
            }
        }
    }

    public void ActivateSensor()
    {
        isActive = true;
        UpdateMaterial();
    }

    public void DeactivateSensor()
    {
        isActive = false;
        UpdateMaterial();
    }

    public void ShowDetection()
    {
        if (detectionIndicator != null)
        {
            detectionIndicator.SetActive(true);
            Invoke("HideDetection", 0.5f); // Hide after 0.5 seconds
        }
    }

    void HideDetection()
    {
        if (detectionIndicator != null)
        {
            detectionIndicator.SetActive(false);
        }
    }
}
```

## User Interface Integration

### Control Panel

Create an interface for robot controls:

```csharp
using UnityEngine;
using UnityEngine.UI;

public class RobotControlPanel : MonoBehaviour
{
    [Header("UI Elements")]
    public Slider distanceSlider;
    public Slider rotationSlider;
    public Button resetButton;
    public Text statusText;

    [Header("Robot References")]
    public OrbitCamera orbitCamera;
    public JointController jointController;

    void Start()
    {
        SetupUI();
    }

    void SetupUI()
    {
        if (distanceSlider != null)
        {
            distanceSlider.onValueChanged.AddListener(OnDistanceChanged);
        }

        if (rotationSlider != null)
        {
            rotationSlider.onValueChanged.AddListener(OnRotationChanged);
        }

        if (resetButton != null)
        {
            resetButton.onClick.AddListener(OnResetClicked);
        }
    }

    void OnDistanceChanged(float value)
    {
        if (orbitCamera != null)
        {
            orbitCamera.distance = value;
        }
    }

    void OnRotationChanged(float value)
    {
        if (orbitCamera != null)
        {
            orbitCamera.xDeg = value * 360f; // Convert to degrees
        }
    }

    void OnResetClicked()
    {
        if (orbitCamera != null)
        {
            orbitCamera.transform.position = new Vector3(0, 2, -10);
            orbitCamera.transform.rotation = Quaternion.Euler(10, 0, 0);
        }

        if (statusText != null)
        {
            statusText.text = "Robot reset to default position";
        }
    }

    public void UpdateStatus(string message)
    {
        if (statusText != null)
        {
            statusText.text = message;
        }
    }
}
```

## Hands-On Exercise: Interactive Robot Control

### Step 1: Set Up Camera Controls

1. Create an orbit camera system for the robot
2. Test different viewing angles and distances
3. Ensure smooth camera movement and rotation

### Step 2: Implement Joint Control

1. Add joint controllers to at least 3 robot joints
2. Create UI sliders or keyboard controls for each joint
3. Test range of motion and safety limits

### Step 3: Add Sensor Visualization

1. Create visual indicators for sensor status
2. Implement detection visualization
3. Test sensor activation and deactivation

### Step 4: Integrate with Physics

1. Ensure visual controls reflect actual physics constraints
2. Test interaction between visual and physics systems
3. Document any synchronization issues

## Assessment

After completing this section, you should be able to:
1. Implement camera controls for navigating around the robot
2. Create manipulation tools for controlling robot movements
3. Design intuitive interfaces for robot interaction
4. Troubleshoot common interaction issues
5. Integrate interaction systems with physics simulation data

## Troubleshooting Common Issues

### Camera Controls Not Working
- Check that target transform is assigned
- Verify mouse input settings in Unity
- Ensure camera scripts are properly attached

### Joint Controls Not Responding
- Verify joint transforms are correctly assigned
- Check that rotation constraints are appropriate
- Ensure joint limits are within reasonable ranges

### Performance Issues with Interaction
- Reduce complexity of interactive elements
- Implement object pooling for frequently created objects
- Optimize update loops and raycasting operations

## Next Steps

Continue to the exercises section to practice implementing human-robot interaction in Unity.