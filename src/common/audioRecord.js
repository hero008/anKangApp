import React, { Component } from 'react';
import { AudioRecorder, AudioUtils } from 'react-native-audio'
import Util from './utils'

export default class audioRecord extends Component {
    constructor(props) {
        super(props);
        this.state = {
            recording: false,//是否录音
            pause: false,//录音是否暂停
            stop: false,//录音是否停止
            currentTime: 0,
        };
    }


    init() {
        return new Promise((resolve) => {
            AudioRecorder.requestAuthorization().then(isAuthor => {
                if(isAuthor){
                    this.state.hasPermission = isAuthor
                    //初始化录音
                    let date = Util.dateFormat('YYYYmmddHHMMSS',new Date())
                    let audioPath = AudioUtils.DocumentDirectoryPath + `/${date}.mp3`
                    this.prepareRecordingPath(audioPath)
                    //录音进度
                    AudioRecorder.onProgress = (data) => {
                        LOG('=====>>>>长度===',data.currentTime)
                        this.state.currentTime = Math.floor(data.currentTime)
                    }
                }
                resolve(isAuthor)
            })
        })
    }

    prepareRecordingPath = (path) => {
        const option = {
            SampleRate: 44100.0,//采样类
            Channels: 2,//通道
            AudioQuality: 'High',//音质
            AudioEncoding: 'aac',//音频编码
            OutputFormat: 'mpeg_4',//输出格式
            MeteringEnabled: false,//是否计量
            MeasurementMode: false,//测量模式
            AudioEncodingBitRate: 32000,//音频编码比特率
            IncludeBase64: false,//是否Base64模式
            AudioSource: 0,//音频源
        }
        AudioRecorder.prepareRecordingAtPath(path, option)
    }

    async onStartRecord() {
        if (this.state.recording) {
            return false
        }
        if (this.state.stop) {
            let date = Util.dateFormat('YYYYmmddHHMMSS',new Date())
            let audioPath = AudioUtils.DocumentDirectoryPath + `/${date}.mp3`
            this.prepareRecordingPath(audioPath)
        }
        this.state.recording = true
        this.state.pause = false
        try {
            LOG('====>>>>开始录音')
            await AudioRecorder.startRecording()
        } catch (err) {
            LOG('===>>>err=====' + err)
        }
    }

    async onPauseRecord() {
        if (!this.state.recording) {
            return false
        }
        try {
            await AudioRecorder.pauseRecording()
        } catch (err) {
            LOG('===>>>err=====' + err)
        }
    }

    async onResumeRecord() {
        if (!this.state.pause) {
            return false
        }
        try {
            await AudioRecorder.resumeRecording()
        } catch (err) {
            LOG('===>>>err=====' + err)
        }
    }

    async onStopRecord() {
        this.state.pause = false
        this.state.stop = true
        return new Promise(async (resolve, reject) => {
            try {
                if (this.state.recording) {
                    this.state.recording = false
                    await AudioRecorder.stopRecording()
                    AudioRecorder.onFinished = (data) => {
                        resolve(data.audioFileURL)
                        LOG('===>>>>' + JSON.stringify(data))
                    }
                } else {
                    LOG('请先开始录音')
                    reject('请先开始录音')
                }

            } catch (err) {
                reject(err)
                LOG('===>>>err=====' + err)
            }
        })

    }


    render() {
        return null
    }
}