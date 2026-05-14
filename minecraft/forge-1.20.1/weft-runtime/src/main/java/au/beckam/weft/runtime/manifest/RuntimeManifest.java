package au.beckam.weft.runtime.manifest;

import java.util.ArrayList;
import java.util.List;

public final class RuntimeManifest {
    public int formatVersion = 1;
    public List<RuntimeManifestItem> items = new ArrayList<>();
}