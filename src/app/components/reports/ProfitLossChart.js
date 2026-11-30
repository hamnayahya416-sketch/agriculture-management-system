import { useSelector } from "react-redux";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { selectProfitLossSeries } from "../../redux/selectors/selectProfitByCrop.js";
import Card from "../common/Card.js";
import {
  CHART_BLACK,
  CHART_BLACK_SOFT,
  CHART_GREEN,
  CHART_GREEN_DARK,
  CHART_GRID,
} from "../../assets/chartPalette.js";

export default function ProfitLossChart() {
  const data = useSelector(selectProfitLossSeries);

  return (
    <Card title="Profit & Loss" subtitle="Revenue against expenses over the last 6 months">
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="4 4" stroke={CHART_GRID} vertical={false} />
            <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip />
            <Legend />
            <ReferenceLine y={0} stroke={CHART_BLACK_SOFT} />
            <Bar
              dataKey="revenue"
              name="Revenue ($)"
              fill={CHART_GREEN}
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="expense"
              name="Expenses ($)"
              fill={CHART_BLACK}
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
            <Line
              dataKey="profit"
              name="Profit ($)"
              stroke={CHART_GREEN_DARK}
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
