# SAC Car Service Intents - Complete Specification

## Overview

This document specifies the exact data collection requirements and intent structure for SAC Car Service. Each piece of information is collected separately with its own intent for optimal user experience and easy data storage.

## Data Collection Requirements

### ✅ **User Input Fields (Required)**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `name` | text | Customer's full name | "John Doe" |
| `email` | text | Customer's email address | "john@example.com" |
| `phone_number` | text | Customer's phone number | "+966501234567" |
| `preferred_location` | select | Service location (must choose one) | "Riyadh" |
| `car_model` | text | Vehicle model | "Toyota Camry" |
| `problem_description` | text | Description of the issue | "Front bumper damage" |
| `photo_upload` | file | Photos of damage | [image files] |

### 🔹 **User Input Fields (Optional)**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `chassis_number` | text (optional) | Vehicle chassis number | "ABC123XYZ456" |

### 🤖 **AI-Generated Fields**

| Field | Type | Source | Description |
|-------|------|--------|-------------|
| `cost_estimation` | number | AI analysis + cost model data | "1500 SAR" |
| `service_type` | text | AI analysis | "Body Repair" / "Dent Removal" / "Paint Job" |

### 🔧 **System-Generated Fields**

| Field | Type | Source | Description |
|-------|------|--------|-------------|
| `job_card_number` | text | System | "JC-2024-001234" |
| `appointment_date` | date | Availability data | "2024-01-15" |
| `appointment_time` | time | Availability data | "10:00 AM" |

## Complete Intent Flow (14 Steps)

### **Step 1: Greeting**
```json
{
  "step_id": "greeting",
  "step_order": 1,
  "prompt_english": "Hi! Welcome to SAC Car Service. I'm here to help you with your vehicle service needs. Let's get started!",
  "user_interaction": true
}
```
**Data collected:** None (introduction only)

---

### **Step 2: Collect Name** ✅ USER INPUT
```json
{
  "step_id": "collect_name",
  "step_order": 2,
  "prompt_english": "May I have your full name please?",
  "user_interaction": true,
  "data_to_collect": ["name"],
  "field_type": "text"
}
```
**Data collected:** `name` (required)

---

### **Step 3: Collect Email** ✅ USER INPUT
```json
{
  "step_id": "collect_email",
  "step_order": 3,
  "prompt_english": "Thank you! What's your email address?",
  "user_interaction": true,
  "data_to_collect": ["email"],
  "field_type": "text"
}
```
**Data collected:** `email` (required)

---

### **Step 4: Collect Phone Number** ✅ USER INPUT
```json
{
  "step_id": "collect_phone_number",
  "step_order": 4,
  "prompt_english": "And what's your phone number?",
  "user_interaction": true,
  "data_to_collect": ["phone_number"],
  "field_type": "text"
}
```
**Data collected:** `phone_number` (required)

---

### **Step 5: Collect Preferred Location** ✅ USER MUST SELECT
```json
{
  "step_id": "collect_preferred_location",
  "step_order": 5,
  "prompt_english": "Which SAC Car Service location would you prefer? Please choose from Riyadh, Jeddah, or Dammam.",
  "user_interaction": true,
  "data_to_collect": ["preferred_location"],
  "field_type": "select",
  "options": ["Riyadh", "Jeddah", "Dammam"]
}
```
**Data collected:** `preferred_location` (required, must be one of: Riyadh, Jeddah, Dammam)

---

### **Step 6: Collect Car Model** ✅ USER INPUT
```json
{
  "step_id": "collect_car_model",
  "step_order": 6,
  "prompt_english": "Perfect! Now, what's your car model? For example, Toyota Camry, Honda Accord, etc.",
  "user_interaction": true,
  "data_to_collect": ["car_model"],
  "field_type": "text"
}
```
**Data collected:** `car_model` (required)

---

### **Step 7: Collect Chassis Number** 🔹 OPTIONAL
```json
{
  "step_id": "collect_chassis_number",
  "step_order": 7,
  "prompt_english": "Do you have your chassis number? If yes, please provide it. If not, you can skip this step.",
  "user_interaction": true,
  "data_to_collect": ["chassis_number"],
  "field_type": "optional"
}
```
**Data collected:** `chassis_number` (optional)

---

### **Step 8: Describe Problem** ✅ USER MUST DEFINE
```json
{
  "step_id": "describe_problem",
  "step_order": 8,
  "prompt_english": "Please describe the problem with your vehicle. What issue are you experiencing?",
  "user_interaction": true,
  "data_to_collect": ["problem_description"],
  "field_type": "text"
}
```
**Data collected:** `problem_description` (required)

---

### **Step 9: Upload Photo** ✅ USER MUST UPLOAD
```json
{
  "step_id": "upload_photo",
  "step_order": 9,
  "prompt_english": "Thank you for the description. Now, please upload photos of the damaged or problematic area.",
  "user_interaction": true,
  "data_to_collect": ["photo_upload"],
  "field_type": "file_upload",
  "ai_action": "request_image_upload"
}
```
**Data collected:** `photo_upload` (required)

---

### **Step 10: AI Cost Analysis** 🤖 AI ANALYZES
```json
{
  "step_id": "ai_cost_analysis",
  "step_order": 10,
  "prompt_english": "I'm now analyzing the damage using our AI system and comparing it with our cost model data...",
  "user_interaction": false,
  "ai_action": "ai_analysis_with_cost_model"
}
```
**AI Action:** Analyzes photo + problem description using cost model sample data

---

### **Step 11: Present Cost Estimation** 🤖 AI GENERATES
```json
{
  "step_id": "present_cost_estimation",
  "step_order": 11,
  "prompt_english": "Based on my analysis, the estimated cost is {estimated_cost} SAR. The recommended service type is {service_type}. Would you like to proceed?",
  "user_interaction": true,
  "data_to_collect": ["cost_estimation", "service_type", "customer_approval"],
  "ai_action": "generate_cost_estimation"
}
```
**Data collected:** 
- `cost_estimation` (AI-generated from cost model)
- `service_type` (AI-generated)
- `customer_approval` (user confirms)

---

### **Step 12: Schedule Appointment** 📅 BASED ON AVAILABILITY
```json
{
  "step_id": "schedule_appointment",
  "step_order": 12,
  "prompt_english": "Excellent! Let me check our availability. Based on our availability data, I have the following time slots. Which one works best for you?",
  "user_interaction": true,
  "data_to_collect": ["appointment_date", "appointment_time"],
  "ai_action": "check_availability_data"
}
```
**Data collected:** 
- `appointment_date` (from availability data)
- `appointment_time` (from availability data)

---

### **Step 13: Generate Job Card** 🎫 SYSTEM GENERATES
```json
{
  "step_id": "generate_job_card",
  "step_order": 13,
  "prompt_english": "Perfect! I'm generating your job card now. Your appointment is confirmed for {appointment_date} at {appointment_time} at our {preferred_location} location.",
  "user_interaction": true,
  "data_to_collect": ["job_card_number"],
  "ai_action": "generate_job_card"
}
```
**Data collected:** `job_card_number` (system-generated)

---

### **Step 14: Final Confirmation**
```json
{
  "step_id": "final_confirmation",
  "step_order": 14,
  "prompt_english": "All set! Your job card number is {job_card_number}. We've sent confirmation to {email} and will SMS {phone_number}. Anything else?",
  "user_interaction": true,
  "data_to_collect": ["additional_requests"]
}
```
**Data collected:** `additional_requests` (optional follow-up)

---

## Data Storage Structure

### **Database Schema Recommendation**

```json
{
  "customer_info": {
    "name": "string (required)",
    "email": "string (required)",
    "phone_number": "string (required)",
    "preferred_location": "enum ['Riyadh', 'Jeddah', 'Dammam'] (required)"
  },
  "vehicle_info": {
    "car_model": "string (required)",
    "chassis_number": "string (optional)"
  },
  "service_request": {
    "problem_description": "string (required)",
    "photo_upload": "file[] (required)",
    "service_type": "string (AI-generated)",
    "cost_estimation": "number (AI-generated)"
  },
  "appointment": {
    "appointment_date": "date (from availability)",
    "appointment_time": "time (from availability)",
    "job_card_number": "string (system-generated)"
  }
}
```

## AI Integration Points

### **1. Cost Model Analysis**
```
Input: photo_upload + problem_description
Process: AI analyzes using Gemini 2.5 Flash + cost model sample data
Output: cost_estimation, service_type
```

### **2. Availability Check**
```
Input: preferred_location
Process: Query availability data for location
Output: available appointment slots
```

### **3. Job Card Generation**
```
Input: All collected data
Process: System generates unique job card
Output: job_card_number
```

## Field Validation Rules

### **Required Fields**
- `name`: Must not be empty
- `email`: Must be valid email format
- `phone_number`: Must be valid phone format
- `preferred_location`: Must be one of: Riyadh, Jeddah, Dammam
- `car_model`: Must not be empty
- `problem_description`: Must not be empty
- `photo_upload`: At least 1 photo required

### **Optional Fields**
- `chassis_number`: Can be empty/skipped

### **AI-Generated Fields**
- `cost_estimation`: Generated by AI using cost model
- `service_type`: Generated by AI based on damage analysis

### **System-Generated Fields**
- `job_card_number`: Auto-generated unique identifier
- `appointment_date`: Selected from availability data
- `appointment_time`: Selected from availability data

## API Integration Requirements

### **External Data Sources Needed**

1. **Cost Model Data**
   - Sample repair costs for different damage types
   - Parts pricing database
   - Labor rate information

2. **Availability Data**
   - Real-time slot availability per location
   - Technician schedules
   - Service bay availability

3. **Customer Database**
   - Existing customer lookup by phone
   - Service history
   - Previous vehicles

## Benefits for Data Storage

### **1. Clean Data Structure**
- ✅ Each field has its own dedicated intent
- ✅ Clear field types and validation
- ✅ Easy to map to database schema
- ✅ No ambiguity in data collection

### **2. Easy Validation**
- ✅ Validate each field separately
- ✅ Clear error messages per field
- ✅ Better data quality

### **3. Simple Integration**
- ✅ Direct mapping to database columns
- ✅ Clear required vs optional fields
- ✅ Structured AI-generated data

### **4. Scalability**
- ✅ Easy to add new fields
- ✅ Easy to modify existing fields
- ✅ Clear data flow

## Usage

### **Generate the Flow**
```typescript
import { generateSACServiceIntents } from '@/lib/generateSACServiceIntents';

const sacFlow = generateSACServiceIntents({
  name: "SAC Car Service Assistant",
  description: "Complete car service booking with AI cost estimation"
});
```

### **Access Data Collection Summary**
```typescript
import { getDataCollectionSummary } from '@/lib/generateSACServiceIntents';

const summary = getDataCollectionSummary();
console.log('Required fields:', summary.required);
console.log('Optional fields:', summary.optional);
console.log('AI-generated fields:', summary.aiGenerated);
```

## Complete JSON Output

See `src/examples/sacServiceIntentsFlow.json` for the complete generated JSON structure with all 14 intents properly configured for easy data storage and optimal user experience.

## Key Points

1. ✅ **14 total intents** (including greeting and confirmation)
2. ✅ **7 required user inputs** (name, email, phone, location, car model, problem, photo)
3. ✅ **1 optional input** (chassis number)
4. ✅ **2 AI-generated values** (cost estimation, service type)
5. ✅ **3 system-generated values** (job card, appointment date/time)
6. ✅ **3 AI actions** (cost analysis, availability check, job card generation)

This structure is optimized for:
- Easy user interaction (one question at a time)
- Clean data storage (clear field mapping)
- AI integration (specific analysis points)
- System automation (availability and job card generation)


