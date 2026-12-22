package com.tgt.markethub.wb;

/** Thrown when the WB search call fails; surfaces on the SyncRun as FAILED + message. */
public class WbSyncException extends RuntimeException {

    public WbSyncException(String message) {
        super(message);
    }

    public WbSyncException(String message, Throwable cause) {
        super(message, cause);
    }
}