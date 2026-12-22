"""Every asset name the releases have carried lands in the kind that says who fetched it."""

import pytest

from release_stats.asset_kinds import asset_kind


@pytest.mark.parametrize(
    ("name", "kind"),
    [
        ("LenzResearch-Setup.exe", "installer_windows"),
        ("LenzResearch-Setup-0.0.40.exe", "installer_windows"),
        ("LenzResearch-Setup-0.0.14.1.exe", "installer_windows"),
        ("LenzResearch-arm64.dmg", "installer_mac"),
        ("LenzResearch-0.0.40-x64.dmg", "installer_mac"),
        ("LenzResearch.AppImage", "installer_appimage"),
        ("LenzResearch-0.0.40-x86_64.AppImage", "installer_appimage"),
        ("LenzResearch.deb", "installer_deb"),
        ("LenzResearch-0.0.40-amd64.deb", "installer_deb"),
        ("lenz-local-electron_2.0.0_amd64.deb", "installer_deb"),
        ("LenzResearch-arm64.zip", "update_zip_mac"),
        ("LenzResearch-0.0.40-x64.zip", "update_zip_mac"),
        ("stable.yml", "manifest_stable_windows"),
        ("stable-mac.yml", "manifest_stable_mac"),
        ("stable-linux.yml", "manifest_stable_linux"),
        ("stable-linux-arm64.yml", "manifest_stable_linux"),
        ("latest.yml", "manifest_legacy_windows"),
        ("latest-mac.yml", "manifest_legacy_mac"),
        ("latest-linux.yml", "manifest_legacy_linux"),
        ("LenzResearch-Setup.exe.blockmap", "blockmap"),
        ("LenzResearch-arm64.zip.blockmap", "blockmap"),
        ("LenzResearch.rpm", "installer_rpm"),
        ("LenzResearch-0.0.40-x86_64.rpm", "installer_rpm"),
        ("LenzResearch-0.0.20-x86_64.rpm", "installer_rpm"),
        ("install.sh", "install_script"),
        ("install.ps1", "install_script"),
        ("Packages", "apt_index"),
        ("Packages.gz", "apt_index"),
        ("Release", "apt_index"),
        ("Release.gpg", "apt_index"),
        ("InRelease", "apt_index"),
        ("lenz-archive-keyring.gpg", "apt_index"),
        ("SHA256SUMS", "checksums"),
        ("LenzResearch.snap", "other"),
        ("beta.yml", "other"),
        ("stable-windows.yml", "other"),
        ("checksums.txt", "other"),
    ],
)
def test_each_asset_name_has_the_kind_of_client_that_fetches_it(name, kind):
    assert asset_kind(name) == kind
