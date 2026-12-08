import { useSelector } from "react-redux";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { selectHealthStatusCounts } from "../../store/selectors/cropSelectors.js";
import Card from "../common/Card.js";
import EmptyState from "../common/EmptyState.js";
import { CHART_BLACK, CHART_GREEN, CHART_GREEN_MID } from "../../assets/chartPalette.js";

const COLORS = {
  Healthy: CHART_GREEN,
  "Needs Attention": CHART_GREEN_MID,
  Critical: CHART_BLACK,
};

export default function CropHealthChart() {
  const data = useSelector(selectHealthStatusCounts);
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <Card title="Crop Health Chart" subtitle="Crops grouped by health status">
      {total === 0 ? (
        <EmptyState title="No data" text="Add crops to see the health breakdown." />
      ) : (
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={62}
                outerRadius={100}
                paddingAngle={3}
                isAnimationActive={false}
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[entry.name] || CHART_GREEN}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
