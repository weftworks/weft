package au.beckam.weft.dev.snapshot.model;

import java.util.LinkedHashMap;
import java.util.Map;

public final class SnapshotTags {
    public Map<String, SnapshotTag> items = new LinkedHashMap<>();
    public Map<String, SnapshotTag> blocks = new LinkedHashMap<>();
}