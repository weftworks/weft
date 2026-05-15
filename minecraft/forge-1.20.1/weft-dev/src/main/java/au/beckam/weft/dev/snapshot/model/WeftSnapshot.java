package au.beckam.weft.dev.snapshot.model;

import java.util.LinkedHashMap;
import java.util.Map;

public final class WeftSnapshot {
    public int formatVersion = 1;
    public String minecraftVersion = "1.20.1";
    public String loader = "forge";

    public Map<String, SnapshotItem> items = new LinkedHashMap<>();
    public Map<String, SnapshotBlock> blocks = new LinkedHashMap<>();
    public Map<String, SnapshotRecipe> recipes = new LinkedHashMap<>();

    public SnapshotTags tags = new SnapshotTags();
}