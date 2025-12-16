import React from 'react';

interface Metric {
    key: string;
    label: string;
    color: string;
}

interface DataPoint {
    date: string;
    [key: string]: number | string;
}

interface CombinedRealtimeChartProps {
  data: DataPoint[];
  metrics: Metric[];
  width?: number;
  height?: number;
}

const CombinedRealtimeChart: React.FC<CombinedRealtimeChartProps> = ({
  data,
  metrics,
  width = 600,
  height = 300,
}) => {
  if (!data || data.length === 0 || !metrics || metrics.length === 0) {
    return <div className="text-center text-dukestar-light-gray p-8">Not enough data to display the chart.</div>;
  }

  const padding = { top: 20, right: 20, bottom: 40, left: 40 }; // Increased left padding for Y-axis labels
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Find max value across all data for a unified Y-axis
  let maxOverallValue = 0;
  data.forEach(d => {
      metrics.forEach(m => {
          if ((d[m.key] as number) > maxOverallValue) {
              maxOverallValue = d[m.key] as number;
          }
      });
  });

  if (maxOverallValue === 0) {
      maxOverallValue = 10; // Avoid division by zero if all data is 0
  } else {
      // Round up to the next ten and add 10% headroom for a cleaner axis
      maxOverallValue = Math.ceil(maxOverallValue / 10) * 10 * 1.1; 
  }

  const lastDataPoint = data[data.length - 1];
  const numYTicks = 5;

  return (
    <div>
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-gray-800/50 rounded-md" aria-label="Historical performance bar chart over 30 days">
            <g role="presentation">
                {/* Y-axis Grid lines and Labels */}
                {[...Array(numYTicks + 1)].map((_, i) => {
                    const tickValue = Math.round((maxOverallValue / numYTicks) * i);
                    const y = height - padding.bottom - ((tickValue / maxOverallValue) * chartHeight);
                    // Don't draw label for 0 to avoid clutter
                    if (y < height - padding.bottom) {
                      return (
                        <g key={`y-tick-${i}`}>
                            <line
                                x1={padding.left}
                                y1={y}
                                x2={width - padding.right}
                                y2={y}
                                stroke="#4A5568"
                                strokeWidth="0.5"
                                strokeDasharray="2,2"
                            />
                            <text x={padding.left - 8} y={y + 4} textAnchor="end" fill="#B3B3B3" fontSize="10">
                                {tickValue}
                            </text>
                        </g>
                      );
                    }
                    return null;
                })}
                
                {/* X-axis Base line */}
                <line 
                  x1={padding.left}
                  y1={height - padding.bottom}
                  x2={width - padding.right}
                  y2={height - padding.bottom}
                  stroke="#4A5568"
                  strokeWidth="1"
                />

                {/* X-axis Labels */}
                <text x={padding.left} y={height - padding.bottom + 20} textAnchor="start" fill="#B3B3B3" fontSize="12">
                  30 days ago
                </text>
                <text x={padding.left + chartWidth / 2} y={height - padding.bottom + 20} textAnchor="middle" fill="#B3B3B3" fontSize="12">
                  15 days ago
                </text>
                <text x={width - padding.right} y={height - padding.bottom + 20} textAnchor="end" fill="#B3B3B3" fontSize="12">
                  Today
                </text>

                {/* Render grouped bars */}
                <g>
                  {data.map((point, index) => {
                      const barGroupWidth = chartWidth / data.length;
                      const barGroupMargin = 0.1; // 10% margin between groups
                      const barWidth = (barGroupWidth * (1 - barGroupMargin)) / metrics.length;
                      const barGroupX = padding.left + index * barGroupWidth;

                      return metrics.map(({ key, color, label }, metricIndex) => {
                          const value = point[key] as number;
                          const barHeight = value > 0 ? (value / maxOverallValue) * chartHeight : 0;
                          const x = barGroupX + (barGroupWidth * barGroupMargin / 2) + (metricIndex * barWidth);
                          const y = height - padding.bottom - barHeight;

                          return (
                              <rect
                                  key={`${point.date}-${key}`}
                                  x={x}
                                  y={y}
                                  width={barWidth}
                                  height={barHeight}
                                  fill={color}
                              >
                                  <title>{`${label} on ${point.date}: ${value}`}</title>
                              </rect>
                          );
                      });
                  })}
                </g>
            </g>
        </svg>
      </div>

      {/* Legend */}
      <div className="flex justify-center items-center flex-wrap gap-x-6 gap-y-2 mt-4 p-2 bg-gray-900/50 rounded-md">
        {metrics.map(({ key, label, color }) => (
            <div key={key} className="flex items-center">
                <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: color }} aria-hidden="true"></div>
                <div>
                    <span className="text-sm text-dukestar-light-gray">{label} (Today): </span>
                    <span className="font-bold text-lg" style={{ color }}>{lastDataPoint ? lastDataPoint[key] : 'N/A'}</span>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default CombinedRealtimeChart;
