-- Create sensor_readings table for Arduino/ESP32 data
CREATE TABLE public.sensor_readings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  node_id TEXT NOT NULL,
  fluid_level NUMERIC NOT NULL,
  distance NUMERIC NOT NULL,
  battery_level NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;

-- Allow public inserts (ESP32 won't have auth tokens)
CREATE POLICY "Allow public insert of sensor data"
  ON public.sensor_readings FOR INSERT
  WITH CHECK (true);

-- Allow authenticated users to read sensor data
CREATE POLICY "Authenticated users can read sensor data"
  ON public.sensor_readings FOR SELECT
  TO authenticated
  USING (true);

-- Index for fast lookups by node
CREATE INDEX idx_sensor_readings_node_id ON public.sensor_readings (node_id);
CREATE INDEX idx_sensor_readings_created_at ON public.sensor_readings (created_at DESC);

-- Enable realtime for this table
ALTER PUBLICATION supabase_realtime ADD TABLE public.sensor_readings;