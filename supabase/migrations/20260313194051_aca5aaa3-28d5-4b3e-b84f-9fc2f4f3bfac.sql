
DROP POLICY "Authenticated users can read sensor data" ON public.sensor_readings;
CREATE POLICY "Allow public read of sensor data" ON public.sensor_readings FOR SELECT TO public USING (true);
