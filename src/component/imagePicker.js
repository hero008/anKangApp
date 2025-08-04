import React, { Component } from 'react'
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Platform
} from 'react-native'
import Modal from 'react-native-modalbox'
import ImagePicker from 'react-native-image-picker'
import util from '../common/utils'

import {PERMISSIONS,requestMultiple} from 'react-native-permissions'

export default class imagePicker extends Component {

    constructor(props) {
        super(props)
        this.state = {

        }
    }

    async onPickImage(type) {

        LOG('-------',ImagePicker)
        let bool = await this.requestPermission()
        console.log(bool,'bool')
        if(!bool){
            util.onToast('请允许APP开启相机和相册')
            return false;
        }

        let result = await this.openPicker(type)
        this.props.onCancel()
        if (result.didCancel) { return false }
        if(!result.fileName){
            result.fileName = new Date()+'.png'
        }
        this.props.onPickImage(result)
    }


    requestPermission(){
        return new Promise((resolve)=>{
            if(Platform.OS=='ios'){
                requestMultiple([PERMISSIONS.IOS.CAMERA, PERMISSIONS.IOS.PHOTO_LIBRARY]).then((statuses) => {

                    let camera = statuses[PERMISSIONS.IOS.CAMERA]
                    let photo = statuses[PERMISSIONS.IOS.PHOTO_LIBRARY]

                    if((camera=='granted'||camera=='limited')&&photo=='granted'||photo=='limited'){
                        resolve(true)
                    }else{
                        resolve(false)
                    }
                });
            }else{
                resolve(true)
            }
        })
    }


    openPicker(type) {
        return new Promise((resolve) => {
            let options = {
                noData: true
            }
            if (type == 'camera') {
                options.maxHeight = 3000
                options.maxWidth = 3000
                options.quality = 1
                options.mediaType = 'photo'
                options.cameraType='back'
                options.includeBase64 = false
                options.saveToPhotos = true

                ImagePicker.launchCamera(options, (res) => {
                    LOG('=====',res)
                    if (res.error && res.error == "Permissions weren't granted") {
                        util.onToast('请到系统应用开启相机权限')
                        return false;
                    }
                    if(res.path||res.uri){
                        resolve(res)
                    }
                })
            } else {
                  options.maxHeight = 3000
                options.maxWidth = 3000
                options.quality = 1
                options.mediaType = 'photo'
                options.cameraType='back'
                options.includeBase64 = false
                options.saveToPhotos = true
                ImagePicker.launchImageLibrary(options, (res) => {
                    LOG('=====',res)
                    if (res.error && res.error == "Permissions weren't granted") {
                        util.onToast('请到系统应用开启相机权限')
                        return false;
                    }
                    if(res.path||res.uri){
                        resolve(res)
                    }

                })
            }
        })
    }


    render() {
        return (
            <Modal
                isOpen={this.props.isOpen}
                style={styles.modal_view}
                position={'bottom'}
                swipeToClose={false}
                backdropPressToClose={true}
                onClosed={() => this.props.onCancel()}
            >
                <View>
                    <TouchableOpacity
                        onPress={() => this.onPickImage('camera')}
                        style={[styles.modal_item, styles.border_b]}>
                        <Text style={{ fontSize: 14, color: "#333" }}>拍照</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => this.onPickImage('album')}
                        style={[styles.modal_item, styles.border_b]}>
                        <Text style={{ fontSize: 14, color: "#333" }}>从相册选择</Text>
                    </TouchableOpacity>
                </View>
                <TouchableOpacity
                    onPress={() => this.props.onCancel()}
                    style={[styles.modal_item]}>
                    <Text style={{ fontSize: 14, color: "#333" }}>取消</Text>
                </TouchableOpacity>
            </Modal>
        )
    }
}
const styles = StyleSheet.create({
    modal_view: {
        backgroundColor: "#fafafa",
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        overflow: 'hidden',
        height: 160,
        justifyContent: 'space-between'
    },
    modal_item: {
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#fff"
    },
    border_b: {
        borderBottomWidth: 1,
        borderBottomColor: "#eaeaea",
    }
})
