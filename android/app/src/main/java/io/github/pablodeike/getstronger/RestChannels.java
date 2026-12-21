package io.github.pablodeike.getstronger;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

/**
 * Rest-timer channels with sound. The notifications plugin gives every
 * channel notification audio, which vibration mode mutes. These play as
 * media instead: vibration mode doesn't mute them, they follow the media
 * volume, and with headphones on they play over the music (which ducks).
 * Ids must match src/platform/native.ts.
 */
final class RestChannels {

    static final String SOUND_VIBRATE = "rest-media-sound-vibrate";
    static final String SOUND = "rest-media-sound";

    /** First versions of these channels, with notification audio. */
    private static final String[] REPLACED = { "rest-sound-vibrate", "rest-sound" };

    private RestChannels() {}

    static void create(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;
        for (String id : REPLACED) manager.deleteNotificationChannel(id);

        Uri sound = Uri.parse(
            ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + context.getPackageName() + "/raw/rest_beep"
        );
        AudioAttributes media = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build();

        manager.createNotificationChannel(channel(SOUND_VIBRATE, "Rest over", true, sound, media));
        manager.createNotificationChannel(channel(SOUND, "Rest over (sound only)", false, sound, media));
    }

    private static NotificationChannel channel(
        String id,
        String name,
        boolean vibrate,
        Uri sound,
        AudioAttributes attributes
    ) {
        NotificationChannel channel = new NotificationChannel(id, name, NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription("Tells you when your rest is over");
        channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        channel.enableVibration(vibrate);
        channel.setSound(sound, attributes);
        return channel;
    }
}
