# Mail Archiver

> A comprehensive solution for archiving, searching, and exporting emails

Keep every email from every account in one private, searchable archive. Mail Archiver connects to your mailboxes and copies incoming and outgoing mail to your Runtipi on a schedule, attachments included.

It works with Gmail, iCloud, Fastmail and any other provider that supports IMAP, as well as Outlook.com and Microsoft 365. You can also import old mail you exported from accounts you no longer use.

- Search years of email by sender, recipient, subject or text, and narrow it down by date, account or folder
- Open emails with their original formatting, and preview or download photos, PDFs and other attachments
- Clear old mail out of a mailbox automatically once it's safely in your archive
- Export a whole account as MBOX or EML files whenever you like
- Copy a single email or an entire archive back to a mailbox, for example when you move to a new provider
- Import MBOX files, or EML files in a ZIP
- See how your mail has grown over the years, who writes to you most and how much space each account takes up
- Give family or colleagues their own login, choose which accounts they can see, and keep a log of who opened, exported or deleted what

**Connecting accounts**

Gmail needs an app password, which you can create in your Google account. Microsoft 365 needs an app registration in Microsoft Entra. New mail is collected every 15 minutes.

**Clearing out old mail**

Mail Archiver never deletes anything from your mailbox unless you turn this on for an account. It goes by the age of each email, not by how long it has been archived, so the first run can remove years of old mail from your provider right after archiving it.

**Advanced settings**

To change the time zone or set up single sign-on with OpenID Connect, edit data/appsettings.json in the app's data folder and restart the app.

## Default Credentials
- **Username**: `admin`
- **Password**: `secure123!`

## Links
- **Upstream Version**: `2612.1`
- **Website**: https://mail-archiver.org
- **Source Repository**: https://github.com/s1t5/mail-archiver
- **Support**: https://github.com/s1t5/mail-archiver/issues
