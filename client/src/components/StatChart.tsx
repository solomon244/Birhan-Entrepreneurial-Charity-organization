import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
export default function StatChart({ data, fill = '#2864A5', axis = '#252B33' }: { data: { name: string; value: number }[]; fill?: string; axis?: string }) {
  return <ResponsiveContainer><BarChart data={data}><XAxis dataKey="name" stroke={axis} /><YAxis stroke={axis} /><Tooltip /><Bar dataKey="value" fill={fill} /></BarChart></ResponsiveContainer>;
}
