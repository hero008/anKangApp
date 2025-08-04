import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TextInput, ImageBackground, TouchableOpacity } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
import { CommonActions } from '@react-navigation/native';
import { Datepicker } from 'beeshell'
import Modal from 'react-native-modalbox'
import RegionModal from '../../component/regionModal';
import ImagePicker from '../../component/imagePicker';
import Loading from '../../component/loading'
import Api from '../../api/api'
import MyStorage from '../../common/myStorage'
export default class bindIDCard extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isOpenPicker: false,
            isLoading: false,
            pickerType: "",
            id_card_front: '',
            id_card_back: ''
        }
    }


    setLoading(val) {
        this.setState({ isLoading: val })
    }

    onPickImage(e) {
        this.setLoading(true)
        let { uri, fileName } = e
        let default_image = {
            uri: uri,
            type: "multipart/form-data",
            name: fileName
        }
        let datakey = []
        datakey['image_file_storageImage'] = default_image
        Api.uploadImage(datakey).then(res => {
            this.setLoading(false)
            if (res.status == 0) {
                let { pickerType } = this.state
                let url = res.data.imageUrl
                this.checkImage(url, pickerType)
            }
        })
    }


    checkImage(url, type) {
        let func
        let obj = {}
        if (type == 'id_card_front') {
            obj.image5 = url
            func = Api.checkFrontIDCard(obj)
        }
        if (type == 'id_card_back') {
            obj.image6 = url
            func = Api.checkBackIDCard(obj)
        }
        func.then(res => {
            if (res.status == 0) {
                this.setState({
                    [type]: url
                })
            } else {
                util.onToast(res.msg)
            }
        })

    }

    onSubmit(){
        let { id_card_front, id_card_back } = this.state
        if(id_card_back&&id_card_front){
            this.props.navigation.replace('bindBank')
        }else{
            util.onToast('请上传正确的身份证照片')
        }
    }


    render() {
        let { id_card_front, id_card_back } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '上传身份证' }} />
                <View style={{ flex: 1 }}>
                    <View style={styles.upload_item}>
                        <View style={{ paddingTop: 5, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>身份证</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
                            <TouchableOpacity
                                onPress={() => this.setState({ isOpenPicker: true, pickerType: 'id_card_front' })}
                            >
                                {
                                    id_card_front ?
                                        <Image
                                            source={{ uri: id_card_front }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/upload.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传身份证正面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => this.setState({ isOpenPicker: true, pickerType: 'id_card_back' })}
                            >
                                {
                                    id_card_back ?
                                        <Image
                                            source={{ uri: id_card_back }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/upload.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传身份证背面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                        </View>
                        <View style={{ paddingHorizontal: 10, paddingTop: 10 }}>
                            <Text style={{ fontSize: 11, color: '#FE9B25' }}>*请上传身份证的正反面照片，注意反光，保证内容清晰可见</Text>
                        </View>
                    </View>
                </View>

                <View style={{ paddingHorizontal: 15, paddingVertical: 12, backgroundColor: "#fff" }}>
                    <TouchableOpacity onPress={() => this.onSubmit()} style={styles.submit_btn}>
                        <Text style={{ fontSize: 15, color: "#000000" }}>提交</Text>
                    </TouchableOpacity>
                </View>

                <ImagePicker
                    isOpen={this.state.isOpenPicker}
                    onCancel={() => this.setState({ isOpenPicker: false })}
                    onPickImage={(e) => this.onPickImage(e)}
                />
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    upload_item: {
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#f7f7f7",
        padding: 15
    },
    upload_bg: {
        width: (util.size.width - 75) / 2,
        height: (util.size.width - 75) / 2 / 150 * 98
    },
    upload_txt: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
        bottom: 15,
    },
    submit_btn: {
        height: 45,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#F1B603",
        borderRadius: 5,
    },
})