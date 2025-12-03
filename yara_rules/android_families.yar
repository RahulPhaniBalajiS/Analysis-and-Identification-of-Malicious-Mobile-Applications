/*
    YARA Rules for Known Android Malware Families
    APK Malware Scanner - CyberSec Terminal
    
    These rules target specific known malware families and campaigns
*/

rule Flubot_Android_Malware
{
    meta:
        description = "Detects Flubot Android malware family"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Flubot"
        
    strings:
        $flubot_1 = "flubot" nocase
        $flubot_2 = "com.adobe.flashplayer"
        $flubot_3 = "fedex" nocase
        $flubot_4 = "dhl" nocase
        $flubot_5 = "package" nocase
        $sms_1 = "android.permission.SEND_SMS"
        $sms_2 = "android.permission.READ_SMS"
        $contacts = "android.permission.READ_CONTACTS"
        $overlay = "android.permission.SYSTEM_ALERT_WINDOW"
        
    condition:
        (1 of ($flubot_*) and 2 of ($sms_*, $contacts, $overlay)) or
        (3 of ($flubot_2, $flubot_3, $flubot_4, $flubot_5) and all of ($sms_*, $overlay))
}

rule Cerberus_Banking_Trojan
{
    meta:
        description = "Detects Cerberus banking trojan"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Cerberus"
        
    strings:
        $cerberus_1 = "cerberus" nocase
        $cerberus_2 = "com.android.update"
        $cerberus_3 = "accessibility_service_config"
        $banking_1 = "overlay" nocase
        $banking_2 = "keylogger" nocase
        $banking_3 = "screenshot" nocase
        $perm_1 = "android.permission.BIND_ACCESSIBILITY_SERVICE"
        $perm_2 = "android.permission.SYSTEM_ALERT_WINDOW"
        $perm_3 = "android.permission.DEVICE_ADMINISTRATOR"
        
    condition:
        1 of ($cerberus_*) and 2 of ($banking_*) and 2 of ($perm_*)
}

rule Anubis_Banker
{
    meta:
        description = "Detects Anubis banking malware"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Anubis"
        
    strings:
        $anubis_1 = "anubis" nocase
        $anubis_2 = "com.google.android.gms.update"
        $anubis_3 = "bank" nocase
        $anubis_4 = "overlay" nocase
        $crypto_1 = "bitcoin" nocase
        $crypto_2 = "wallet" nocase
        $keylog = "keylogger"
        $screen = "screenshot"
        
    condition:
        2 of ($anubis_*) and (1 of ($crypto_*) or $keylog or $screen)
}

rule Alien_Banking_Trojan
{
    meta:
        description = "Detects Alien banking trojan (Cerberus variant)"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Alien"
        
    strings:
        $alien_1 = "alien" nocase
        $alien_2 = "com.android.chrome.update"
        $alien_3 = "teamviewer" nocase
        $remote_1 = "vnc" nocase
        $remote_2 = "remote" nocase
        $remote_3 = "control" nocase
        $overlay = "overlay"
        $accessibility = "accessibility"
        
    condition:
        1 of ($alien_*) and 1 of ($remote_*) and ($overlay or $accessibility)
}

rule Joker_Premium_SMS
{
    meta:
        description = "Detects Joker premium SMS malware"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "high"
        family = "Joker"
        
    strings:
        $joker_1 = "joker" nocase
        $joker_2 = "premium" nocase
        $joker_3 = "subscription" nocase
        $sms_1 = "android.permission.SEND_SMS"
        $sms_2 = "android.permission.READ_SMS"
        $sms_3 = "android.permission.RECEIVE_SMS"
        $contacts = "android.permission.READ_CONTACTS"
        $phone = "android.permission.READ_PHONE_STATE"
        
    condition:
        (1 of ($joker_*) and all of ($sms_*)) or
        (2 of ($joker_*) and 2 of ($sms_*) and ($contacts or $phone))
}

rule Ghimob_Brazilian_Banker
{
    meta:
        description = "Detects Ghimob Brazilian banking trojan"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Ghimob"
        
    strings:
        $ghimob_1 = "ghimob" nocase
        $ghimob_2 = "com.android.update.system"
        $brazil_1 = "banco" nocase
        $brazil_2 = "bradesco" nocase
        $brazil_3 = "itau" nocase
        $brazil_4 = "santander" nocase
        $screen_1 = "screenshot"
        $screen_2 = "screen_capture"
        $keylog = "keylogger"
        
    condition:
        (1 of ($ghimob_*) and 2 of ($brazil_*)) or
        (1 of ($ghimob_*) and 1 of ($screen_*) and $keylog)
}

rule Hydra_Banking_Trojan
{
    meta:
        description = "Detects Hydra banking trojan"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Hydra"
        
    strings:
        $hydra_1 = "hydra" nocase
        $hydra_2 = "com.android.system.update"
        $bank_1 = "banking" nocase
        $bank_2 = "overlay" nocase
        $bank_3 = "injection" nocase
        $perm_1 = "android.permission.SYSTEM_ALERT_WINDOW"
        $perm_2 = "android.permission.BIND_ACCESSIBILITY_SERVICE"
        $perm_3 = "android.permission.DEVICE_ADMINISTRATOR"
        
    condition:
        1 of ($hydra_*) and 2 of ($bank_*) and 2 of ($perm_*)
}

rule Eventbot_Mobile_Banker
{
    meta:
        description = "Detects EventBot mobile banking trojan"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "EventBot"
        
    strings:
        $event_1 = "eventbot" nocase
        $event_2 = "com.android.secure.update"
        $event_3 = "accessibility" nocase
        $keylog_1 = "keylogger"
        $keylog_2 = "keystroke"
        $overlay_1 = "overlay"
        $overlay_2 = "window"
        $sms = "android.permission.READ_SMS"
        
    condition:
        1 of ($event_*) and 1 of ($keylog_*) and 1 of ($overlay_*) and $sms
}

rule Ginp_Banking_Trojan
{
    meta:
        description = "Detects Ginp banking trojan"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Ginp"
        
    strings:
        $ginp_1 = "ginp" nocase
        $ginp_2 = "com.android.application.update"
        $bank_1 = "bank" nocase
        $bank_2 = "credit" nocase
        $bank_3 = "card" nocase
        $overlay = "overlay"
        $accessibility = "accessibility"
        $admin = "admin"
        
    condition:
        1 of ($ginp_*) and 2 of ($bank_*) and ($overlay or $accessibility or $admin)
}

rule Haken_Android_RAT
{
    meta:
        description = "Detects Haken Android RAT"
        author = "CyberSec Terminal"
        date = "2024-01-01"
        version = "1.0"
        severity = "critical"
        family = "Haken"
        
    strings:
        $haken_1 = "haken" nocase
        $haken_2 = "com.system.android.update"
        $rat_1 = "remote" nocase
        $rat_2 = "control" nocase
        $rat_3 = "shell" nocase
        $rat_4 = "execute" nocase
        $network = "socket"
        $command = "command"
        
    condition:
        1 of ($haken_*) and 2 of ($rat_*) and ($network or $command)
}
