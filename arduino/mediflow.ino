const int trigPin = D7;
const int echoPin = D8;

long duration;
float distance;
float fluid;

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecure.h>

// WiFi
const char* ssid =" " ;
const char* password =" ";

// Supabase
const char* host = "rlxwwpxhbzqxxjqxtyeb.supabase.co";
const char* endpoint = "/functions/v1/sensor-data";
const char* apiKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJseHd3cHhoYnpxeHhqcXh0eWViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5NDc2OTQsImV4cCI6MjA4ODUyMzY5NH0.LjiMZftIwPrfVU5NU1UH-0CGQOOgNd751ETejvPuZC8";

const float MAX_DISTANCE = 25.0;
const float MIN_DISTANCE = 0;

String incomingData = "";

void setup() {

  Serial.begin(9600);

  delay(1000);

  Serial.println("NodeMCU STARTED");

  WiFi.begin(ssid, password);

  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("WiFi connected");
  Serial.println(WiFi.localIP());

  
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
}

void loop() {

  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  duration = pulseIn(echoPin, HIGH);

  distance = duration * 0.034 / 2;


  if (distance <= MIN_DISTANCE)
    fluid = 100;

  else if (distance >= MAX_DISTANCE)
    fluid = 0;

  else
    fluid = (MAX_DISTANCE - distance) /
            (MAX_DISTANCE - MIN_DISTANCE) * 100;

  Serial.print("Distance: ");
  Serial.print(distance);
  Serial.print(" cm -> Fluid: ");
  Serial.print(fluid);
  Serial.println("%");

  sendToCloud(distance, fluid);

  delay(5000);
  
}

void sendToCloud(float distance, float fluid) {

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected");
    return;
  }


  WiFiClientSecure client;
  client.setInsecure(); // Bypass SSL verification for ESP8266

  HTTPClient http;
  String url = "https://" + String(host) + String(endpoint);

  http.begin(client, url);

  http.addHeader("Content-Type", "application/json");
  http.addHeader("apikey", apiKey);
  
  // REQUIRED for Supabase Edge Functions:
  http.addHeader("Authorization", "Bearer " + String(apiKey)); 

  Serial.println("Sending data to Supabase...");

  // Format the JSON strictly
  String body = "{\"nodeId\":\"Node01\",\"ml\":" + String(fluid, 1) +
                ",\"distance\":" + String(distance, 1) +
                ",\"battery\":100}";

  Serial.println(body);

  int code = http.POST(body);

  Serial.print("HTTP Response Code: ");
  Serial.println(code);

  String response = http.getString();
  Serial.println(response);

  http.end();
}
