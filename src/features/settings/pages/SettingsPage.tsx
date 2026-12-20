import { updateSettings } from '@/db/settingsRepository';
import { weightStepOf, type Settings } from '@/domain/settings';
import { WEIGHT_STEPS } from '@/domain/units';
import { PageHeader } from '@/ui/PageHeader';
import { RestSelect } from '@/ui/RestSelect';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { Switch } from '@/ui/Switch';
import { BackupSection } from '../components/BackupSection';
import { SettingsSection } from '../components/SettingsSection';
import { useSettings } from '../settingsContext';

const units = [
  { value: 'kg', label: 'kg' },
  { value: 'lb', label: 'lb' },
] as const;

export function SettingsPage() {
  const settings = useSettings();
  const set = (change: Partial<Settings>) => void updateSettings(change);

  return (
    <>
      <PageHeader title="Settings" />
      <div className="flex flex-col gap-6 pb-6">
        <SettingsSection title="Units">
          <div className="p-3">
            <SegmentedControl
              label="Weight unit"
              options={units}
              value={settings.unit}
              onChange={(unit) => set({ unit })}
            />
          </div>
          <label className="flex min-h-12 items-center justify-between px-4">
            <span>Weight step</span>
            <select
              value={String(weightStepOf(settings))}
              onChange={(e) => {
                const step = Number(e.target.value);
                set(settings.unit === 'kg' ? { weightStepKg: step } : { weightStepLb: step });
              }}
              className="bg-surface-raised text-text h-9 rounded-lg px-2"
            >
              {WEIGHT_STEPS[settings.unit].map((step) => (
                <option key={step} value={String(step)}>
                  {step} {settings.unit}
                </option>
              ))}
            </select>
          </label>
        </SettingsSection>

        <SettingsSection title="Rest timer">
          <div className="flex min-h-12 items-center justify-between px-4">
            <span>Default rest</span>
            <RestSelect
              label="Default rest"
              seconds={settings.defaultRestSeconds}
              onChange={(defaultRestSeconds) => set({ defaultRestSeconds })}
            />
          </div>
          <Switch
            label="Sound"
            checked={settings.soundEnabled}
            onChange={(soundEnabled) => set({ soundEnabled })}
          />
          <Switch
            label="Vibration"
            checked={settings.vibrationEnabled}
            onChange={(vibrationEnabled) => set({ vibrationEnabled })}
          />
        </SettingsSection>

        <BackupSection />
      </div>
    </>
  );
}
