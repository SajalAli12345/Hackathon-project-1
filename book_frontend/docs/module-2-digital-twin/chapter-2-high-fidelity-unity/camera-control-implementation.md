---
sidebar_position: 6
title: 'Camera Control Implementation'
---

# Camera Control Implementation

## Overview

This section provides detailed implementation guides for various camera control systems in Unity for digital twin applications. You'll learn how to create intuitive camera systems that allow users to effectively view and interact with robot models and environments.

## Learning Objectives

By the end of this section, you will be able to:

- Implement multiple camera control systems (orbit, first-person, third-person)
- Create smooth camera transitions and animations
- Add camera constraints and collision avoidance
- Optimize camera performance for real-time applications
- Troubleshoot common camera control issues

## Orbit Camera System

### Basic Orbit Camera Implementation

Create a camera that orbits around a target object:

```csharp
using UnityEngine;

[AddComponentMenu("Camera/Orbit Camera")]
public class OrbitCamera : MonoBehaviour
{
    [Header("Target Setup")]
    public Transform target; // Object to orbit around
    public Vector3 targetOffset = Vector3.zero; // Offset from target center
    public float distance = 10.0f; // Distance from target
    public float maxDistance = 20f; // Maximum distance
    public float minDistance = 2f; // Minimum distance

    [Header("Rotation Speed")]
    public float xSpeed = 250.0f; // Horizontal rotation speed
    public float ySpeed = 120.0f; // Vertical rotation speed

    [Header("Rotation Limits")]
    [Range(-90f, 90f)] public float yMinLimit = -20f;
    [Range(-90f, 90f)] public float yMaxLimit = 80f;

    [Header("Smoothing")]
    public float xSmooth = 0.05f; // Horizontal smoothing
    public float ySmooth = 0.05f; // Vertical smoothing

    [Header("Zoom Settings")]
    public float zoomSpeed = 20f; // Zoom sensitivity
    public float zoomDampening = 5f; // Zoom smoothing

    private float xDeg = 0f;
    private float yDeg = 0f;
    private float currentDistance;
    private float desiredDistance;
    private Quaternion currentRotation;
    private Quaternion desiredRotation;
    private Quaternion rotation;
    private Vector3 position;

    void Start()
    {
        if (target == null)
        {
            Debug.LogError("Orbit Camera: Target is not assigned!");
            return;
        }

        // Initialize camera rotation and distance
        Vector3 angles = transform.eulerAngles;
        xDeg = angles.x;
        yDeg = angles.y;

        currentDistance = distance;
        desiredDistance = distance;

        // Make the rigid body not change rotation
        if (GetComponent<Rigidbody>())
            GetComponent<Rigidbody>().freezeRotation = true;
    }

    void LateUpdate()
    {
        if (!target)
            return;

        // Read input for rotation
        float inputX = Input.GetAxis("Mouse X");
        float inputY = Input.GetAxis("Mouse Y");

        // Handle mouse rotation
        if (Input.GetMouseButton(1)) // Right mouse button
        {
            xDeg += inputX * xSpeed * 0.02f;
            yDeg -= inputY * ySpeed * 0.02f;
        }

        // Handle touch rotation (for mobile)
        if (Input.touchCount == 2)
        {
            Touch touch1 = Input.GetTouch(0);
            Touch touch2 = Input.GetTouch(1);

            Vector2 touch1Prev = touch1.position - touch1.deltaPosition;
            Vector2 touch2Prev = touch2.position - touch2.deltaPosition;

            float prevMagnitude = (touch1Prev - touch2Prev).magnitude;
            float currentMagnitude = (touch1.position - touch2.position).magnitude;

            float difference = currentMagnitude - prevMagnitude;

            desiredDistance -= difference * 0.1f;
        }

        // Handle zoom with mouse wheel
        desiredDistance -= Input.GetAxis("Mouse ScrollWheel") * Time.deltaTime * zoomSpeed * Mathf.Abs(desiredDistance);

        // Clamp distance
        desiredDistance = Mathf.Clamp(desiredDistance, minDistance, maxDistance);

        // Calculate rotation
        yDeg = ClampAngle(yDeg, yMinLimit, yMaxLimit);
        desiredRotation = Quaternion.Euler(yDeg, xDeg, 0);
        currentRotation = transform.rotation;

        // Smoothly rotate towards the target rotation
        rotation = Quaternion.Lerp(currentRotation, desiredRotation, ySmooth * Time.deltaTime);
        transform.rotation = rotation;

        // Calculate position
        Vector3 targetPos = target.position + targetOffset;
        position = targetPos - (rotation * Vector3.forward * desiredDistance);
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

    // Public methods for external control
    public void SetTarget(Transform newTarget)
    {
        target = newTarget;
    }

    public void SetDistance(float newDistance)
    {
        desiredDistance = Mathf.Clamp(newDistance, minDistance, maxDistance);
    }

    public void SetRotation(float x, float y)
    {
        xDeg = x;
        yDeg = ClampAngle(y, yMinLimit, yMaxLimit);
    }
}
```

### Advanced Orbit Camera with Collision Detection

Add collision detection to prevent the camera from going through objects:

```csharp
using UnityEngine;
using System.Collections;

[AddComponentMenu("Camera/Advanced Orbit Camera")]
public class AdvancedOrbitCamera : MonoBehaviour
{
    [Header("Target Setup")]
    public Transform target;
    public Vector3 targetOffset = Vector3.zero;
    public float distance = 10.0f;
    public float maxDistance = 20f;
    public float minDistance = 2f;

    [Header("Collision Detection")]
    public LayerMask collisionLayerMask = -1; // All layers
    public float collisionRadius = 0.2f; // Radius for collision sphere
    public float collisionSmoothTime = 0.2f; // Smooth time for collision response

    [Header("Rotation Settings")]
    public float xSpeed = 250.0f;
    public float ySpeed = 120.0f;
    [Range(-90f, 90f)] public float yMinLimit = -20f;
    [Range(-90f, 90f)] public float yMaxLimit = 80f;

    private float xDeg = 0f;
    private float yDeg = 0f;
    private float currentDistance;
    private float desiredDistance;
    private float correctedDistance;
    private Vector3 collisionDampVelocity;
    private bool isColliding = false;

    void Start()
    {
        if (target == null)
        {
            Debug.LogError("Advanced Orbit Camera: Target is not assigned!");
            return;
        }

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

        // Handle input
        HandleInput();

        // Apply collision detection
        ApplyCollisionDetection();

        // Update camera position
        UpdateCameraPosition();
    }

    void HandleInput()
    {
        float inputX = Input.GetAxis("Mouse X");
        float inputY = Input.GetAxis("Mouse Y");

        if (Input.GetMouseButton(1)) // Right mouse button
        {
            xDeg += inputX * xSpeed * 0.02f;
            yDeg -= inputY * ySpeed * 0.02f;
        }

        // Clamp vertical rotation
        yDeg = ClampAngle(yDeg, yMinLimit, yMaxLimit);

        // Handle zoom
        desiredDistance -= Input.GetAxis("Mouse ScrollWheel") * Time.deltaTime * 1000f * Mathf.Abs(desiredDistance);
        desiredDistance = Mathf.Clamp(desiredDistance, minDistance, maxDistance);
    }

    void ApplyCollisionDetection()
    {
        // Calculate desired position
        Vector3 desiredPosition = target.position + targetOffset - (transform.rotation * Vector3.forward * desiredDistance);

        // Check for collisions between target and desired camera position
        Vector3 directionToCamera = transform.position - (target.position + targetOffset);
        float distanceToCamera = directionToCamera.magnitude;

        RaycastHit[] hits = Physics.RaycastAll(target.position + targetOffset, -directionToCamera.normalized,
            distanceToCamera, collisionLayerMask);

        // Find the closest hit that's not the target or camera
        float minDistance = distanceToCamera;
        foreach (RaycastHit hit in hits)
        {
            if (hit.collider.transform != target && hit.collider.transform != transform)
            {
                float hitDistance = Vector3.Distance(target.position + targetOffset, hit.point);
                minDistance = Mathf.Min(minDistance, hitDistance);
            }
        }

        // Apply collision correction
        correctedDistance = Mathf.SmoothDamp(currentDistance, minDistance, ref collisionDampVelocity, collisionSmoothTime);
        correctedDistance = Mathf.Clamp(correctedDistance, minDistance, desiredDistance);

        isColliding = correctedDistance < desiredDistance - 0.1f;
    }

    void UpdateCameraPosition()
    {
        // Calculate position
        yDeg = ClampAngle(yDeg, yMinLimit, yMaxLimit);
        Quaternion rotation = Quaternion.Euler(yDeg, xDeg, 0);

        Vector3 targetPos = target.position + targetOffset;
        Vector3 position = targetPos - (rotation * Vector3.forward * correctedDistance);

        transform.rotation = rotation;
        transform.position = position;

        currentDistance = correctedDistance;
    }

    static float ClampAngle(float angle, float min, float max)
    {
        if (angle < -360)
            angle += 360;
        if (angle > 360)
            angle -= 360;
        return Mathf.Clamp(angle, min, max);
    }

    // Visualize collision radius in editor
    void OnValidate()
    {
        collisionRadius = Mathf.Max(collisionRadius, 0.01f);
    }

#if UNITY_EDITOR
    void OnDrawGizmos()
    {
        if (target != null)
        {
            // Draw collision radius
            Gizmos.color = isColliding ? Color.red : Color.green;
            Gizmos.DrawWireSphere(transform.position, collisionRadius);

            // Draw ray for collision detection
            Gizmos.color = Color.yellow;
            Gizmos.DrawLine(target.position + targetOffset, transform.position);
        }
    }
#endif
}
```

## First-Person Camera System

### Basic First-Person Camera

Create a camera for immersive first-person interaction:

```csharp
using UnityEngine;

[AddComponentMenu("Camera/First Person Camera")]
public class FirstPersonCamera : MonoBehaviour
{
    [Header("Movement Settings")]
    public float moveSpeed = 5.0f;
    public float runMultiplier = 2.0f;
    public float jumpForce = 8.0f;
    public float gravity = -9.81f;

    [Header("Look Settings")]
    public float lookSensitivity = 2.0f;
    public float smoothTime = 0.1f;
    [Range(0, 90)] public float maxLookAngle = 85f;

    [Header("Ground Check")]
    public Transform groundCheck;
    public float groundDistance = 0.4f;
    public LayerMask groundMask;

    [Header("Other Settings")]
    public bool lockCursor = true;

    private CharacterController controller;
    private float yVelocity;
    private bool isGrounded;
    private float currentLookX, currentLookY;
    private float targetLookX, targetLookY;
    private float smoothLookX, smoothLookY;

    void Start()
    {
        controller = GetComponent<CharacterController>();

        if (controller == null)
        {
            Debug.LogError("First Person Camera: CharacterController component is required!");
            return;
        }

        if (lockCursor)
        {
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
        }
    }

    void Update()
    {
        HandleGrounding();
        HandleMovement();
        HandleLooking();
    }

    void HandleGrounding()
    {
        if (groundCheck != null)
        {
            isGrounded = Physics.CheckSphere(groundCheck.position, groundDistance, groundMask);
        }
        else
        {
            isGrounded = controller.isGrounded;
        }

        if (isGrounded && yVelocity < 0)
        {
            yVelocity = -2f;
        }
    }

    void HandleMovement()
    {
        float speed = moveSpeed;

        // Run if holding shift
        if (Input.GetKey(KeyCode.LeftShift))
        {
            speed *= runMultiplier;
        }

        float horizontal = Input.GetAxis("Horizontal");
        float vertical = Input.GetAxis("Vertical");

        Vector3 move = transform.right * horizontal + transform.forward * vertical;

        // Apply movement
        controller.Move(move * speed * Time.deltaTime);

        // Handle jumping
        if (Input.GetButtonDown("Jump") && isGrounded)
        {
            yVelocity = Mathf.Sqrt(jumpForce * -2f * gravity);
        }

        // Apply gravity
        yVelocity += gravity * Time.deltaTime;
        Vector3 gravityMove = new Vector3(0, yVelocity, 0);
        controller.Move(gravityMove * Time.deltaTime);
    }

    void HandleLooking()
    {
        if (Cursor.lockState == CursorLockMode.Locked)
        {
            targetLookX = Input.GetAxis("Mouse X") * lookSensitivity;
            targetLookY = Input.GetAxis("Mouse Y") * lookSensitivity;

            smoothLookX = Mathf.SmoothDamp(smoothLookX, targetLookX, ref currentLookX, smoothTime);
            smoothLookY = Mathf.SmoothDamp(smoothLookY, targetLookY, ref currentLookY, smoothTime);

            // Apply rotation
            transform.Rotate(Vector3.up * smoothLookX);

            float rotationY = transform.localEulerAngles.x - smoothLookY;
            rotationY = ClampAngle(rotationY, -maxLookAngle, maxLookAngle);
            transform.localEulerAngles = new Vector3(rotationY, transform.localEulerAngles.y, 0);
        }
    }

    static float ClampAngle(float angle, float min, float max)
    {
        if (angle < -360) angle += 360;
        if (angle > 360) angle -= 360;
        return Mathf.Clamp(angle, min, max);
    }

    public void ToggleCursorLock()
    {
        lockCursor = !lockCursor;
        Cursor.lockState = lockCursor ? CursorLockMode.Locked : CursorLockMode.None;
        Cursor.visible = !lockCursor;
    }
}
```

## Third-Person Camera System

### Basic Third-Person Camera

Create a camera that follows the player character:

```csharp
using UnityEngine;

[AddComponentMenu("Camera/Third Person Camera")]
public class ThirdPersonCamera : MonoBehaviour
{
    [Header("Target Setup")]
    public Transform target;
    public Vector3 targetOffset = new Vector3(0, 0.8f, 0); // Offset from target (e.g., eye level)

    [Header("Camera Position")]
    public float distance = 5.0f; // Distance behind the target
    public float height = 2.0f; // Height above the target
    public float maxDistance = 15f;
    public float minDistance = 1f;

    [Header("Smoothing")]
    public float smoothSpeed = 10f;
    public float rotationSmoothSpeed = 5f;

    [Header("Collision Detection")]
    public LayerMask collisionLayerMask = -1;
    public float collisionRadius = 0.2f;

    private Vector3 desiredPosition;
    private Vector3 currentVelocity;

    void Start()
    {
        if (target == null)
        {
            Debug.LogError("Third Person Camera: Target is not assigned!");
            return;
        }
    }

    void LateUpdate()
    {
        if (!target)
            return;

        CalculateDesiredPosition();
        ApplyCollisionDetection();
        SmoothFollow();
    }

    void CalculateDesiredPosition()
    {
        // Calculate position behind and above the target
        Vector3 behindTarget = target.position - target.forward * distance;
        desiredPosition = behindTarget + Vector3.up * height;
    }

    void ApplyCollisionDetection()
    {
        // Check for collisions between target and camera
        Vector3 directionToCamera = transform.position - (target.position + targetOffset);
        float distanceToCamera = directionToCamera.magnitude;

        RaycastHit hit;
        if (Physics.SphereCast(target.position + targetOffset, collisionRadius,
            -directionToCamera.normalized, out hit, distanceToCamera, collisionLayerMask))
        {
            // Move camera closer to avoid collision
            desiredPosition = hit.point + hit.normal * collisionRadius;
        }
    }

    void SmoothFollow()
    {
        // Smoothly move to the desired position
        transform.position = Vector3.SmoothDamp(transform.position, desiredPosition,
            ref currentVelocity, 1f / smoothSpeed);

        // Look at the target with offset
        Vector3 lookPosition = target.position + targetOffset;
        transform.LookAt(lookPosition);
    }

    // Public methods for external control
    public void SetTarget(Transform newTarget)
    {
        target = newTarget;
    }

    public void SetDistance(float newDistance)
    {
        distance = Mathf.Clamp(newDistance, minDistance, maxDistance);
    }

    public void SetHeight(float newHeight)
    {
        height = newHeight;
    }
}
```

## Camera Switching System

### Camera Manager for Multiple Camera Types

Create a system to switch between different camera types:

```csharp
using UnityEngine;
using System.Collections.Generic;

public enum CameraType
{
    Orbit,
    FirstPerson,
    ThirdPerson,
    FreeLook
}

[AddComponentMenu("Camera/Camera Manager")]
public class CameraManager : MonoBehaviour
{
    [Header("Camera Setup")]
    public List<Camera> availableCameras = new List<Camera>();
    public Transform playerTransform; // For first-person/third-person cameras

    [Header("Camera Settings")]
    public CameraType defaultCamera = CameraType.Orbit;
    public float switchTransitionTime = 0.5f;

    [Header("UI References")]
    public GameObject cameraUI; // UI to show camera info

    private Camera currentCamera;
    private int currentCameraIndex = 0;
    private bool isSwitching = false;

    void Start()
    {
        InitializeCameras();
        SwitchToCamera(defaultCamera);
    }

    void InitializeCameras()
    {
        // Find all cameras in the scene if not manually assigned
        if (availableCameras.Count == 0)
        {
            Camera[] allCameras = FindObjectsOfType<Camera>();
            foreach (Camera cam in allCameras)
            {
                availableCameras.Add(cam);
            }
        }

        // Disable all cameras initially
        foreach (Camera cam in availableCameras)
        {
            cam.enabled = false;
        }
    }

    void Update()
    {
        HandleCameraSwitchingInput();
    }

    void HandleCameraSwitchingInput()
    {
        // Switch cameras using number keys (1, 2, 3, etc.)
        for (int i = 0; i < availableCameras.Count; i++)
        {
            if (Input.GetKeyDown(KeyCode.Alpha1 + i))
            {
                SwitchToCamera(i);
                break;
            }
        }

        // Alternative: Use mouse wheel for camera switching
        if (Input.GetAxis("Mouse ScrollWheel") != 0)
        {
            float scroll = Input.GetAxis("Mouse ScrollWheel");
            int direction = scroll > 0 ? -1 : 1; // Negative scroll goes forward
            SwitchToNextCamera(direction);
        }
    }

    public void SwitchToCamera(int cameraIndex)
    {
        if (isSwitching || cameraIndex < 0 || cameraIndex >= availableCameras.Count)
            return;

        StartCoroutine(SwitchCameraCoroutine(cameraIndex));
    }

    public void SwitchToCamera(CameraType cameraType)
    {
        // Find the first camera of the specified type
        for (int i = 0; i < availableCameras.Count; i++)
        {
            // In a real implementation, you might tag cameras or use other identification methods
            // This is a simplified approach
            if (i < availableCameras.Count)
            {
                SwitchToCamera(i);
                break;
            }
        }
    }

    public void SwitchToNextCamera(int direction = 1)
    {
        int nextIndex = (currentCameraIndex + direction) % availableCameras.Count;
        if (nextIndex < 0)
            nextIndex = availableCameras.Count - 1;

        SwitchToCamera(nextIndex);
    }

    System.Collections.IEnumerator SwitchCameraCoroutine(int newCameraIndex)
    {
        isSwitching = true;

        // Disable current camera
        if (currentCamera != null)
        {
            currentCamera.enabled = false;
        }

        // Enable new camera
        Camera newCamera = availableCameras[newCameraIndex];
        newCamera.enabled = true;
        currentCamera = newCamera;
        currentCameraIndex = newCameraIndex;

        // Optional: Add transition effects here
        yield return new WaitForSeconds(switchTransitionTime);

        isSwitching = false;
    }

    public Camera GetCurrentCamera()
    {
        return currentCamera;
    }

    public int GetCurrentCameraIndex()
    {
        return currentCameraIndex;
    }

    public int GetCameraCount()
    {
        return availableCameras.Count;
    }

    public void SetPlayerTransform(Transform player)
    {
        playerTransform = player;
    }
}
```

## Camera Effects and Utilities

### Camera Shake Effect

Add camera shake for impact effects:

```csharp
using UnityEngine;

public class CameraShake : MonoBehaviour
{
    [Header("Shake Settings")]
    public float shakeDuration = 0.3f;
    public float shakeMagnitude = 0.7f;
    public float dampingSpeed = 1.0f;

    private Vector3 originalPosition;
    private float currentShakeDuration = 0f;

    void Start()
    {
        originalPosition = transform.localPosition;
    }

    void Update()
    {
        if (currentShakeDuration > 0)
        {
            transform.localPosition = originalPosition + Random.insideUnitSphere * shakeMagnitude;
            currentShakeDuration -= Time.deltaTime * dampingSpeed;
        }
        else
        {
            currentShakeDuration = 0f;
            transform.localPosition = originalPosition;
        }
    }

    public void ShakeCamera(float duration, float magnitude)
    {
        currentShakeDuration = duration;
        shakeMagnitude = magnitude;
    }

    public void TriggerShake()
    {
        ShakeCamera(shakeDuration, shakeMagnitude);
    }
}
```

## Hands-On Exercise: Camera System Implementation

### Step 1: Implement Orbit Camera

1. Create the OrbitCamera script with smooth rotation and zoom
2. Test with a robot model to ensure smooth operation
3. Add collision detection to prevent camera clipping

### Step 2: Add First-Person Camera

1. Create a first-person controller for closer inspection
2. Implement smooth looking mechanics
3. Add collision detection for the character controller

### Step 3: Create Camera Manager

1. Implement the CameraManager to switch between camera types
2. Add UI indicators for current camera mode
3. Test switching between different camera perspectives

### Step 4: Optimize Performance

1. Ensure camera systems don't impact frame rate
2. Test collision detection performance
3. Verify smooth transitions between cameras

## Assessment

After completing this section, you should be able to:
1. Implement multiple camera control systems (orbit, first-person, third-person)
2. Add collision detection and constraints to camera systems
3. Create smooth camera transitions and animations
4. Optimize camera performance for real-time applications
5. Troubleshoot common camera control issues

## Troubleshooting Common Issues

### Camera Jittering
- Increase smoothing values
- Ensure consistent frame rate
- Check for conflicting movement scripts

### Camera Clipping Through Objects
- Adjust collision detection settings
- Verify layer masks are configured correctly
- Increase collision radius if needed

### Input Not Responding
- Check that cursor is properly locked/unlocked
- Verify input axis names match Unity Input Manager
- Ensure no other objects are capturing mouse input

### Performance Issues with Camera Systems
- Reduce complexity of collision detection
- Use object pooling for frequently created objects
- Optimize update loops and raycasting operations

## Next Steps

Continue to learn about model import procedures from Gazebo to Unity to complete the camera control and visualization pipeline.