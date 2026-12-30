import MailOutlineIcon from '@mui/icons-material/MailOutline';
import type { User } from '@supabase/supabase-js';
import { useState } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/helpers/errors';
import { supabase } from '@/libs/supabase';
import { sendStatusEmail } from '@/services/apiStore';
import { SwitchField } from './SettingsFields';

/** Saved on the account and not in this browser, because the server reads it when it sends. */
export function EmailSettings({ user }: { user: User }) {
  const [isBusy, setIsBusy] = useState(false);
  const { email_reminders, email_status } = user.user_metadata;

  const run = async (action: () => Promise<void>) => {
    setIsBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const savePreference = (preference: { email_reminders?: boolean; email_status?: boolean }) =>
    run(async () => {
      const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
      const result = await supabase?.auth.updateUser({
        data: { ...preference, timezone: timeZone },
      });
      if (result?.error) throw result.error;
    });

  return (
    <>
      <h3 className="settings-section">
        <MailOutlineIcon fontSize="small" /> EMAIL
      </h3>
      <SwitchField
        label="Daily reminder of due tasks"
        checked={email_reminders === true}
        disabled={isBusy}
        onChange={(checked) => savePreference({ email_reminders: checked })}
      />
      <SwitchField
        label="Status every Monday"
        checked={email_status === true}
        disabled={isBusy}
        onChange={(checked) => savePreference({ email_status: checked })}
      />
      <button
        type="button"
        className="settings-cancel settings-send"
        disabled={isBusy}
        onClick={() =>
          run(async () => {
            await sendStatusEmail();
            toast.success(`Status sent to ${user.email}`);
          })
        }
      >
        Email me my status now
      </button>
    </>
  );
}
