# Vital Drip Monitor

You are designing a complete prototype system for a hospital monitoring project called “Drip Detector.”

Assume you know nothing about the system beforehand.
Your task is to generate the full implementation based only on the requirements described below.

Do not simplify the system. Treat it like a real product prototype.

PROJECT PURPOSE

The purpose of the system is to help hospital staff monitor IV electrolyte bottles for multiple patients in real time.

Currently nurses must physically check each IV bottle to see if the fluid is running low. This process is repetitive and sometimes delays response when a bottle becomes empty.

This system automates monitoring by measuring fluid levels with a sensor and displaying the information on a central digital dashboard.

Hospital staff should be able to quickly see:

• Which patients are stable
• Which patients need attention
• Which bottles are close to empty

The system must alert staff when fluid levels become critical.

SYSTEM COMPONENTS

The system has two major parts:

A hardware device placed near each IV bottle.

A web-based monitoring dashboard used by hospital staff.

The hardware device measures fluid level and sends the data wirelessly to the dashboard.

HARDWARE DEVICE REQUIREMENTS

The device uses the following components:

• ESP32 microcontroller
• Ultrasonic distance sensor mounted above the IV bottle
• Buzzer for audible alert
• Status LED indicator
• WiFi connection

The ultrasonic sensor measures the distance between the sensor and the liquid surface inside the IV bottle.

When the bottle is full, the measured distance is small.
As the bottle empties, the distance increases.

The device must periodically measure the distance and convert that measurement into an estimate of the remaining fluid level.

The device should determine a patient status based on fluid level:

Stable – bottle has plenty of fluid remaining
Warning – bottle is running low
Critical – bottle is close to empty

When the device detects a critical condition it should trigger a local alert using the buzzer and LED.

The device must also transmit monitoring data wirelessly so the web dashboard can display it.

Each device should send data that includes:

• Patient identifier
• Ward identifier
• Bed number
• Current measured distance
• Calculated fluid level percentage
• Status classification (stable, warning, critical)
• Timestamp of the measurement
• Device battery level (simulated if necessary)

WEB DASHBOARD PURPOSE

The dashboard is the main interface used by hospital staff to monitor patients.

It must display information clearly so nurses can immediately identify patients who need attention.

The dashboard should look like a mission-critical monitoring interface, similar to an ICU monitoring station.

The interface should prioritize clarity, readability, and quick recognition of alerts.

DASHBOARD LAYOUT

The interface should contain the following areas:

A left navigation sidebar
A top status bar
A statistics overview section
A patient monitoring area
An activity log panel

NAVIGATION SIDEBAR

The sidebar should contain navigation items such as:

Dashboard
Patients
Alerts
Analytics
Settings
Logout

The sidebar should remain fixed while navigating the interface.

TOP STATUS BAR

The top bar should display:

• System title “Drip Detector”
• Current time and date
• A system status indicator showing whether the monitoring system is online
• A notification icon for alerts
• A toggle for switching between dark mode and light mode

OVERVIEW STATISTICS

A row of summary indicators should show:

Total number of monitored patients
Number of stable patients
Number of warning patients
Number of critical patients

These statistics should update automatically based on patient data.

PATIENT MONITORING AREA

The main area of the dashboard should display patient information visually using cards.

Each patient should have a card containing:

• Patient name
• Ward name
• Bed number
• Device battery level
• Last update timestamp
• Current fluid level percentage

The card should visually display the fluid level using a vertical progress indicator representing the IV bottle level.

PATIENT STATUS VISUALIZATION

Each patient card should clearly indicate status.

Stable patients should appear visually calm.
Warning patients should appear highlighted.
Critical patients should appear urgent and attention-grabbing.

Critical patients should also display an alert indicator.

PATIENT ORGANIZATION

Patients should be grouped into three monitoring zones:

Needs Attention
Stable
Refill Completed

When a patient's status changes, the card should move to the appropriate zone automatically.

Each zone should be scrollable and capable of displaying multiple patient cards.

PATIENT MANAGEMENT FEATURES

The dashboard must allow staff to manage monitored patients.

Staff should be able to:

Add a new patient
Remove a patient
Edit patient information

Patient records should include:

Patient name
Patient ID
Ward
Bed number
Assigned device ID

SEARCH AND SORTING

Staff should be able to search and organize patients.

The dashboard should allow:

Searching by patient name
Filtering by ward
Filtering by status
Sorting by ward
Sorting by bed number

Sorting by ward should function correctly and consistently.

USER AUTHENTICATION

The system should include login and signup pages.

There are three types of users:

Doctor
Nurse
Administrator

Each role has different responsibilities.

Doctors primarily view patient data and trends.
Nurses monitor alerts and respond to critical conditions.
Administrators manage patients and devices.

Users must log in before accessing the dashboard.

ALERT MANAGEMENT

When a patient becomes critical the system should create an alert.

Alerts should appear prominently on the dashboard.

Each alert should display:

Patient name
Ward and bed number
Time since the alert was triggered

Staff should be able to acknowledge an alert after addressing the issue.

ACTIVITY LOG

The system should record system events.

Examples include:

Patient status changes
Device updates
Alert acknowledgements
Patient additions or removals

These events should appear in a chronological activity log panel.

FOCUS MODE

The dashboard should support a focus mode designed for dedicated monitoring screens.

In this mode the interface hides navigation and non-essential panels so the most critical patient information fills the screen.

DARK MODE

The dashboard must support a dark theme suitable for low-light hospital environments.

The design should prioritize high contrast and readability.

SYSTEM DATA FLOW

The monitoring devices collect sensor readings and send data wirelessly.

The dashboard receives this data and updates patient cards accordingly.

Whenever new measurements arrive, the interface should reflect updated fluid levels and status changes.

OUTPUT REQUIREMENT

Generate all code necessary to demonstrate this prototype system, including:

• Microcontroller firmware for the monitoring device
• Web dashboard interface
• User authentication interface
• Data handling logic

The implementation should demonstrate the complete concept of the monitoring system described above. 

We're using an arduino so we neeed steps, and code to integrate it with arduino too

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mediflowembedx.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3e35715e-d8ef-43ce-a0a4-3a043096b9fd).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
