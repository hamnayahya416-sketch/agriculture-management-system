import { useSelector } from "react-redux";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { selectHarvestVsSalesSeries } from "../../store/selectors/summarySelectors.js";
import Card from "../common/Card.js";
import { CHART_GREEN, CHART_GREEN_DARK, CHART_GRID } from "../../assets/chartPalette.js";

export default function HarvestChart() {
  const data = useSelector(selectHarvestVsSalesSeries);

  return (
    <Card title="Harvest vs Sales" subtitle="Kilograms harvested against kilograms sold (6 months)">
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="4 4" stroke={CHART_GRID} vertical={false} />
            <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="harvest"
              name="Harvested (kg)"
              fill={CHART_GREEN}
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="sales"
              name="Sold (kg)"
              fill={CHART_GREEN_DARK}
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
