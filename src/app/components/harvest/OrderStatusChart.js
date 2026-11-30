import { useSelector } from "react-redux";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { selectOrderStatusCounts } from "../../redux/selectors/summarySelectors.js";
import Card from "../common/Card.js";
import {
  CHART_BLACK_SOFT,
  CHART_GREEN,
  CHART_GREEN_DARK,
  CHART_GREEN_MID,
  CHART_BLACK,
} from "../../assets/chartPalette.js";

const COLORS = {
  Pending: CHART_GREEN_MID,
  Processing: CHART_GREEN_DARK,
  Packed: CHART_BLACK_SOFT,
  Delivered: CHART_GREEN,
  Cancelled: CHART_BLACK,
};

export default function OrderStatusChart() {
  const statusCounts = useSelector(selectOrderStatusCounts);

  return (
    <Card title="Order Status" subtitle="Orders by current status">
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusCounts}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
              isAnimationActive={false}
            >
              {statusCounts.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name] || CHART_BLACK} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
