# Putting Westward Immortals on Google Play

`godot/tools/aab.sh` makes `godot/build/westward-play.aab`: a bundle for Android 16 (API 36), 64-bit ARM, app id `com.beecloudstudio.westwardimmortals`, **not signed**. The owner signs it on his own computer. The key never goes into this repository, a chat or an email.

## 1. Make your upload key (once)
Needs Java (JDK 17 or newer). Same commands on Windows, Mac and Linux. It asks for a password and your name: type them there and nowhere else.
```
keytool -genkeypair -v -keystore westward-upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000
```
Keep `westward-upload.jks` and its password in two safe places. With Google's Play App Signing, a lost upload key can be replaced by asking Google; the key that signs the game for players stays with Google.

## 2. Sign the bundle (every release)
```
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore westward-upload.jks westward-play.aab upload
jarsigner -verify westward-play.aab
```
The second command must say `jar verified`. A warning that the certificate is self-signed is normal.

## 3. Upload
Play Console: Create app (Game) → Test and release → Testing → Internal testing → Create release → upload the bundle. Try it on your own phone from there first. Then make a **closed test** with the same bundle. A personal developer account opened after 13 November 2023 must keep at least 12 testers opted in for 14 days in a row before it may ask for the public release; the internal test does not count.

The app id `com.beecloudstudio.westwardimmortals` is fixed for good by the first upload.

**Free or paid is a one-way door.** A paid game can become free, but one that was ever offered free can never become paid under the same app id.

## Answers for the forms
| Question | Answer |
|---|---|
| Data collected or shared | None |
| Permissions, ads, sign-in, in-app purchases | None |
| Contains content that needs a login to review | No |
| Category | Game, Action |
| Content rating questionnaire | Fantasy violence without blood; no gambling, no chat, no user content, no location |
| Target age | 13 and over is the simple choice: under 13 brings the Families rules |
| Privacy policy | https://github.com/jace5869/westward-immortals/blob/main/docs/PRIVACY.md |

## Store text
**Name (30):** Westward Immortals

**Short description (80):** Fast 3v3 arena battles from Journey to the West. Offline. No ads, no purchases.

**Full description:**
Sun Wukong has a staff the size of a mountain and no patience at all. Pick a side.

Westward Immortals is a fast arena battler set in the world of Journey to the West. Three heroes a side, one enemy pagoda, and a match that is over in three to five minutes.

EIGHT LEGENDS
Sun Wukong, Tang Sanzang, Sha Wujing, Zhu Bajie, the White Dragon Prince, Princess Iron Fan, the Bull Demon King and the White Bone Spirit. Each one fights in a way of their own, and every ability has a second version to learn.

ULTIMATES WORTH WAITING FOR
Fight well and your ultimate charges faster. Then drop a temple bell, raise a burning mountain, or grow a staff that reaches heaven.

TEN ARENAS
From the Cloud Terrace to the courts of the dead, each with its own paths, music and boss. Beat the boss and it fights for you.

EARN EVERYTHING
Outfits, glowing armor, trophies and hero levels, all won by playing. There is nothing to buy.

PLAY ANYWHERE
Works without internet. Touch or controller, on phones and tablets. Three difficulties, practice mode, and three-on-three or one-on-one against computer heroes.
