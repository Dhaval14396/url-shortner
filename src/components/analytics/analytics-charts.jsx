"use client";

import { MapPin, Smartphone, Sparkles, Copy } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import { CHART_PALETTE } from "@/constants";

import { Button } from "@/components/ui/button";

import { getCountryClickData, getDeviceClickData } from "@/lib/utils";

const CHART_COLORS = CHART_PALETTE.map((c) => c.hex);

// Custom Duolingo-styled Recharts Tooltip
const DuolingoChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white border-2 border-swan rounded-2xl p-3 shadow-duo-card space-y-1">
        <p className="text-xs font-extrabold uppercase tracking-wider text-wolf">
          {label || data.name || "Traffic"}
        </p>
        <p className="text-lg font-black text-eel flex items-center gap-1.5">
          <span
            className="size-3 rounded-full shrink-0"
            style={{ backgroundColor: data.fill || CHART_COLORS[0] }}
          />
          <span>
            {data.value} {data.value === 1 ? "click" : "clicks"}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export default function AnalyticsCharts({ analytics, clicks, onCopy }) {
  if (!clicks || clicks === 0) {
    return (
      <div className="bg-white rounded-3xl border-2 border-dashed border-swan p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-4">
        <div className="size-16 sm:size-20 rounded-3xl bg-polar border-2 border-swan flex items-center justify-center text-duo-orange shadow-duo-card">
          <Sparkles className="size-8 sm:size-10" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <div className="space-y-1.5 max-w-sm">
          <h3 className="text-xl sm:text-2xl font-black text-eel">
            No clicks yet!
          </h3>
          <p className="text-sm font-semibold text-wolf leading-relaxed">
            Share your link with the world. Once someone clicks it, real-time device and location charts will pop up right here!
          </p>
        </div>

        {onCopy && (
          <div className="pt-2">
            <Button
              variant="default"
              size="default"
              onClick={onCopy}
              className="shadow-[0_4px_0_#58A700] w-full sm:w-auto"
            >
              <Copy className="size-4 mr-2 stroke-[3]" />
              Copy & Share Link
            </Button>
          </div>
        )}
      </div>
    );
  }

  const countryData = getCountryClickData(analytics || []);
  const deviceData = getDeviceClickData(analytics || []);

  return (
    <div className="space-y-6">
      {/* Location Bar Chart Card */}
      <div className="bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card space-y-5">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-duo-tint-info-bg border-2 border-duo-tint-info-border flex items-center justify-center text-duo-blue shrink-0">
            <MapPin className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-lg font-black text-eel">
              Clicks by Location
            </h3>
            <p className="text-xs font-semibold text-wolf">
              Geographic breakdown of user clicks
            </p>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={countryData}
              margin={{ top: 10, right: 10, left: -16, bottom: 10 }}
            >
              <CartesianGrid
                stroke="#E5E5E5"
                strokeDasharray="4 4"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fill: "#777777", fontSize: 12, fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#777777", fontSize: 12, fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<DuolingoChartTooltip />} />
              <Bar
                dataKey="clicks"
                fill="#1CB0F6"
                radius={[8, 8, 0, 0]}
                maxBarSize={48}
                animationDuration={600}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Device Pie Chart Card */}
      <div className="bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card space-y-5">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-duo-tint-warning-bg border-2 border-duo-tint-warning-border flex items-center justify-center text-duo-orange-dark shrink-0">
            <Smartphone className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-lg font-black text-eel">
              Clicks by Device
            </h3>
            <p className="text-xs font-semibold text-wolf">
              Desktop, mobile and tablet distribution
            </p>
          </div>
        </div>

        <div className="h-64 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={deviceData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                innerRadius={45}
                paddingAngle={4}
              >
                {deviceData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  />
                ))}
              </Pie>
              <Tooltip content={<DuolingoChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2">
          {deviceData.map((d, index) => (
            <div
              key={d.name}
              className="flex items-center gap-2 px-3 py-1 rounded-full bg-polar border-2 border-swan text-xs font-bold text-eel shrink-0"
            >
              <span
                className="size-3 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    CHART_COLORS[index % CHART_COLORS.length],
                }}
              />
              <span className="capitalize">{d.name}:</span>
              <span className="font-black text-duo-blue">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
