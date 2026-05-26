interface CardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
}

const Card = ({ title, value, icon, color = 'primary' }: CardProps) => {
  const colorClasses = {
    primary: 'bg-primary-500',
    medical: 'bg-medical-500',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]} text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default Card;
