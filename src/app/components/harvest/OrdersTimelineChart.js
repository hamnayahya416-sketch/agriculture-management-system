import { useSelector } from "react-redux";
import {
  Bar,
  CartesianGrid,
  Legend,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { selectOrdersOverTime } from "../../redux/selectors/summarySelectors.js";
import Card from "../common/Card.js";
import { CHART_BLACK, CHART_GREEN, CHART_GRID } from "../../assets/chartPalette.js";

export default function OrdersTimelineChart() {
  const data = useSelector(selectOrdersOverTime);

  return (
    <Card title="Orders Over Time" subtitle="Monthly order revenue and order count">
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="4 4" stroke={CHART_GRID} vertical={false} />
            <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis yAxisId="left" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis
              yAxisId="right"
              orientation="right"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip />
            <Legend />
            <Bar
              yAxisId="left"
              dataKey="revenue"
              name="Revenue ($)"
              fill={CHART_GREEN}
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
            <Line
              yAxisId="right"
              dataKey="orders"
              name="Orders"
              stroke={CHART_BLACK}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
