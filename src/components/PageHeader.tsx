import { ReloadOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip, Typography } from 'antd';
import type { ReactNode } from 'react';

const { Title, Text } = Typography;

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  count?: number;
  countLabel?: string;
  icon?: ReactNode;
  onRefresh?: () => void;
  loading?: boolean;
  extra?: ReactNode;
  toolbar?: ReactNode;
}

export const PageHeader = ({
  title,
  subtitle,
  count,
  countLabel = 'total item',
  icon,
  onRefresh,
  loading,
  extra,
  toolbar,
}: PageHeaderProps) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          {icon && (
            <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center text-lg shrink-0 mt-0.5">
              {icon}
            </div>
          )}
          <div>
            <div className="flex items-center flex-wrap gap-2.5">
              <Title level={3} style={{ margin: 0, letterSpacing: '-0.02em' }}>
                {title}
              </Title>
              {typeof count === 'number' && (
                <Tag
                  color="indigo"
                  style={{ margin: 0, fontWeight: 700, borderRadius: 999 }}
                >
                  {count} {countLabel}
                </Tag>
              )}
            </div>
            {subtitle && (
              <Text type="secondary" className="text-sm block mt-0.5">
                {subtitle}
              </Text>
            )}
          </div>
        </div>

        <Space wrap>
          {onRefresh && (
            <Tooltip title="Muat ulang data">
              <Button
                icon={<ReloadOutlined spin={loading} />}
                onClick={onRefresh}
                disabled={loading}
              />
            </Tooltip>
          )}
          {extra}
        </Space>
      </div>

      {toolbar && (
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          {toolbar}
        </div>
      )}
    </div>
  );
};
