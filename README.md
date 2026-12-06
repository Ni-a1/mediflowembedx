# MediFlow | IoT-Based IV Fluid Monitoring System

**Turning conventional IV setups into smart, remotely monitorable systems.**

MediFlow is an IoT-based IV fluid monitoring prototype designed to reduce the need for continuous manual supervision of conventional gravity-fed IV setups. The system uses an ultrasonic sensor to monitor fluid levels in an IV container and transmits the readings wirelessly to a cloud-connected web dashboard.

By combining embedded hardware, wireless communication, cloud integration and a web-based interface, MediFlow explores a low-cost approach to continuous IV fluid-level monitoring.

## Project Overview

In conventional IV setups, healthcare staff must periodically inspect fluid containers to determine whether they need replacement. This repetitive process can increase monitoring workload and delay attention when fluid levels become low.

MediFlow aims to address this challenge through an integrated monitoring system consisting of:

- An embedded hardware unit for measuring IV fluid levels.
- Wireless communication for transmitting sensor readings.
- A cloud backend for handling incoming data.
- A centralized web dashboard for monitoring fluid-level information.

## Key Features

- **Continuous Fluid-Level Monitoring:** Uses ultrasonic distance measurements to estimate the remaining fluid level in an IV container.
- **Embedded Data Processing:** Processes sensor readings using a NodeMCU ESP8266 microcontroller.
- **Wireless Communication:** Transmits monitoring data over Wi-Fi.
- **Cloud Integration:** Uses Supabase for backend data handling.
- **Web-Based Dashboard:** Provides a centralized interface for viewing monitoring information.
- **Low-Cost Architecture:** Built using readily available sensors and microcontroller hardware.

## System Architecture

```text
       IV Fluid Container
               |
               v
      Ultrasonic Sensor
            HC-SR04
               |
               v
       NodeMCU ESP8266
        Sensor Processing
               |
               v
          Wi-Fi
               |
               v
       Supabase Backend
               |
               v
       Web Dashboard
               |
               v
      Fluid-Level Monitoring
```

## Technology Stack

| Category | Technologies |
|---|---|
| Microcontroller | NodeMCU ESP8266 |
| Sensor | HC-SR04 Ultrasonic Sensor |
| Firmware | Arduino IDE, Embedded C++ |
| Communication | Wi-Fi, HTTPS |
| Backend | Supabase |
| Frontend | React, TypeScript |
| Build Tool | Vite |
| UI Styling | Tailwind CSS |
| Dashboard Development | Lovable |

## Hardware Components

- NodeMCU ESP8266 development board
- HC-SR04 ultrasonic distance sensor
- IV fluid container
- Connecting wires and supporting hardware

### Sensor Connections

| HC-SR04 Pin | NodeMCU ESP8266 Pin |
|---|---|
| TRIG | D7 |
| ECHO | D8 |

**Hardware note:** The HC-SR04 ECHO pin typically outputs 5 V, while ESP8266 GPIO pins are not 5 V tolerant. Use an appropriate voltage divider or logic-level shifter.

## Working Principle

1. The ultrasonic sensor measures the distance between itself and the fluid surface inside the IV container.
2. The NodeMCU ESP8266 receives and processes the sensor readings.
3. The measured distance is used to estimate the remaining fluid level.
4. The ESP8266 establishes a Wi-Fi connection and transmits the readings to the configured Supabase endpoint.
5. The web dashboard retrieves the available monitoring data and presents it through a centralized interface.

## Repository Structure

```text
mediflowembedx/
│
├── arduino/
│   └── mediflow.ino
│
├── public/
│
├── src/
│   └── Dashboard source files
│
├── supabase/
│   └── Backend configuration and functions
│
├── docs/
│   ├── MediFlow_Project_Report.pdf
│   └── MediFlow_Lean_Canvas.pdf
│
├── README.md
├── .gitignore
├── package.json
└── package-lock.json
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Ni-a1/mediflowembedx.git
cd mediflowembedx
```

### 2. Set Up the Web Dashboard

Ensure Node.js and npm are installed.

Install the project dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal to access the dashboard.

### 3. Set Up the Hardware

- Connect the HC-SR04 ultrasonic sensor to the NodeMCU ESP8266.
- Connect the board to your computer using USB.
- Open `arduino/mediflow.ino` in Arduino IDE.
- Install the ESP8266 board package and required libraries.

### 4. Configure the Firmware

Update the local firmware configuration with:

- Your Wi-Fi network credentials.
- The appropriate Supabase endpoint and required authentication configuration.

Do not commit Wi-Fi passwords, private API keys or other sensitive credentials to the repository.

### 5. Upload the Firmware

Select the appropriate ESP8266 board and COM port in Arduino IDE, compile the firmware and upload it to the NodeMCU.

## Project Documentation

Additional project documentation:

- [Technical Project Report](docs/MediFlow_Project_Report.pdf)
- [Lean Canvas Model](docs/MediFlow_Lean_Canvas.pdf)

The project report documents the engineering work and system implementation, while the Lean Canvas presents the problem, proposed solution, value proposition and business model.

## Live Demo

Explore the web dashboard:

**[MediFlow – Live Dashboard](https://mediflowembedx.lovable.app/)**

## Future Scope

Potential directions for further development include:

- Improved sensor calibration and fluid-level estimation accuracy.
- Historical monitoring and data visualization.
- Multi-device and multi-patient monitoring.
- Configurable alert thresholds and notification mechanisms.
- Improved hardware reliability and validation under practical operating conditions.

## Project Information

**Project:** MediFlow – IoT-Based IV Fluid Monitoring System  
**Role:** Team Lead  
**Institution:** National Institute of Technology, Kurukshetra  
**Year:** 2026

